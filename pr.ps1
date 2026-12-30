<#
.SYNOPSIS
  Checks the current branch, pushes it and opens a pull request to develop; with -Merge, squash-merges it.
.DESCRIPTION
  Needs the GitHub CLI (gh), logged in with write access. Never commits: commit your work first.
  The checks depend on what the branch changes:
    backend files              rubocop first (it is quick), in Docker
    client/ or public/build/   .\build.ps1 -Check, then pnpm check
    backend files              rspec, in Docker; it runs side by side with pnpm check
    public/build/              also rspec (its specs check the build manifest)
    only docs or scripts       none
  A check that passed is remembered for the committed files (in .git/pr-checks.json), so after a failure only the
  failed ones run again. Any new commit that changes a file starts over.
  Playwright tests are not included. An open pull request for the branch is reused.
.PARAMETER Title
  Pull request title. Default: the existing pull request's title, or else the last commit's subject.
.PARAMETER BodyFile
  File with the pull request description. Default for a new one: the list of the branch's commits.
.PARAMETER Merge
  Squash-merge the pull request, update develop and delete the branch here and on GitHub.
.PARAMETER SkipChecks
  Don't run the checks. Only for a commit that already passed them.
.PARAMETER Recheck
  Run every check again, even those that already passed on the same files.
.PARAMETER Yes
  Don't ask before merging.
.EXAMPLE
  .\pr.ps1 -Title "feat: my change"
.EXAMPLE
  .\pr.ps1 -Merge -SkipChecks
#>
[CmdletBinding()]
param(
  [string]$Title,
  [string]$BodyFile,
  [switch]$Merge,
  [switch]$SkipChecks,
  [switch]$Recheck,
  [switch]$Yes
)

$ErrorActionPreference = 'Stop'
# Resolve before changing folder, so a relative path means what the caller typed.
if ($BodyFile) { $BodyFile = (Resolve-Path -LiteralPath $BodyFile).ProviderPath }
Set-Location $PSScriptRoot
. "$PSScriptRoot/script/git_helpers.ps1"

function Invoke-Gh { Invoke-Native gh $args }

# Windows PowerShell drops double quotes from arguments of native programs unless they are escaped.
function ConvertTo-NativeArgument([string]$Value) {
  if ($PSNativeCommandArgumentPassing -and $PSNativeCommandArgumentPassing -ne 'Legacy') { return $Value }
  return $Value -replace '(\\*)"', '$1$1\"'
}

function Invoke-Check([string]$Name, [scriptblock]$Command) {
  Write-Host "==> $Name"
  & $Command
  if ($LASTEXITCODE -ne 0) { throw "$Name failed (exit code $LASTEXITCODE). Nothing was pushed." }
}

# Checks that passed are remembered per tree (the committed files), so after a failure only the failed checks run again.
# The file lives in .git, so it is never committed. -Recheck ignores it.
$gitDir = Invoke-Git rev-parse --absolute-git-dir
$passedFile = Join-Path $gitDir 'pr-checks.json'
$passed = @()

function Save-Passed([string]$Name) {
  $script:passed += $Name
  (@{ tree = $script:tree; passed = $script:passed } | ConvertTo-Json -Compress) | Set-Content -LiteralPath $script:passedFile
}

# Runs a check unless it already passed on this tree; remembers a pass. Returns whether the check is fine.
function Test-Check([string]$Name, [scriptblock]$Command) {
  if ($Name -in $script:passed) {
    Write-Host "==> $Name (passed on this commit before, skipped)"
    return $true
  }
  Write-Host "==> $Name"
  # Out-Host: the command's output would otherwise become part of this function's return value, which is then
  # always "true" and hides a failure.
  & $Command | Out-Host
  if ($LASTEXITCODE -ne 0) { return $false }
  Save-Passed $Name
  return $true
}

# --- 1. Preconditions ---------------------------------------------------------------------------
$setup = "Run 'winget install --id GitHub.cli', open a new terminal, then 'gh auth login'."
if (-not (Get-Command gh -ErrorAction SilentlyContinue)) { throw "GitHub CLI (gh) is not installed. $setup" }
& gh auth status --hostname github.com | Out-Null
if ($LASTEXITCODE -ne 0) { throw "GitHub CLI (gh) is not logged in. $setup" }

$branch = & git symbolic-ref --quiet --short HEAD
if ($LASTEXITCODE -ne 0) { throw 'HEAD is detached. Switch to your branch first.' }
if ($branch -in 'develop', 'master') { throw "You are on $branch. Create a branch first: .\new-branch.ps1 <name>" }

# A forgotten new file would be missing from the pull request.
Assert-CleanTree -IncludeUntracked -Hint 'Commit or remove them, then run this again.'

# --- 2. Compare with develop --------------------------------------------------------------------
Invoke-Git fetch origin --prune
if ([int](Invoke-Git rev-list --count origin/develop..HEAD) -eq 0) { throw "$branch has no commits of its own." }
if ([int](Invoke-Git rev-list --count HEAD..origin/develop) -gt 0) {
  throw "$branch is behind origin/develop. Run 'git merge origin/develop', then '.\build.ps1', and commit the result. public/build/ must be rebuilt, not merged by hand."
}
$sha = Invoke-Git rev-parse HEAD

# --- 3. Checks ----------------------------------------------------------------------------------
if ($SkipChecks) {
  Write-Host '==> Skipping the checks'
} else {
  $files = @(Invoke-Git -c core.quotepath=false diff --name-only --no-renames origin/develop...HEAD)
  $frontend = @($files -match '^(client|public/build)/').Count -gt 0
  $buildOutput = @($files -match '^public/build/').Count -gt 0
  $backend = @($files -match '^((app|bin|config|db|lib|spec)/|Gemfile|Rakefile$|config\.ru$|\.ruby-version$)').Count -gt 0

  $tree = Invoke-Git rev-parse 'HEAD^{tree}'
  if (-not $Recheck -and (Test-Path -LiteralPath $passedFile)) {
    $saved = Get-Content -LiteralPath $passedFile -Raw | ConvertFrom-Json
    if ($saved.tree -eq $tree) { $passed = @($saved.passed) }
  }

  $failed = @()

  # The quickest check goes first: a style error shows up in seconds, not after the long ones.
  if ($backend) {
    if (-not (Test-Check 'rubocop' { docker compose run --rm web bin/rubocop })) { $failed += 'rubocop' }
  }

  if (-not $failed -and $frontend) {
    Write-Host '==> Checking the committed build'
    # Throws if public/build is stale. It also switches to the Node version that pnpm needs.
    & "$PSScriptRoot/build.ps1" -Check
    # The build writes LF over files that autocrlf checked out as CRLF, so git would report them as modified
    # (and -Merge would refuse to run). The content is the same, so this only refreshes git's index.
    Invoke-Git add --update public/build
  }

  if (-not $failed) {
    $runPnpm = $frontend -and ('pnpm check' -notin $passed)
    $runRspec = ($backend -or $buildOutput) -and ('rspec' -notin $passed)
    $pnpmCheck = { Push-Location client; try { corepack pnpm check } finally { Pop-Location } }

    if ($runPnpm -and $runRspec) {
      # pnpm runs on the host and rspec in Docker, so they run side by side. Only one rspec may run at a time: it
      # purges the shared test database.
      Write-Host '==> pnpm check and rspec, side by side (the output of pnpm check follows after rspec)'
      $pnpmLog = Join-Path ([IO.Path]::GetTempPath()) "pr-pnpm-$PID.log"
      $corepack = (Get-Command corepack -CommandType Application | Select-Object -First 1).Source
      $env:NO_COLOR = '1'
      try {
        $pnpm = Start-Process -FilePath $corepack -ArgumentList 'pnpm', 'check' -WorkingDirectory (Join-Path $PSScriptRoot 'client') `
          -RedirectStandardOutput $pnpmLog -RedirectStandardError "$pnpmLog.err" -NoNewWindow -PassThru
      } finally {
        Remove-Item Env:NO_COLOR
      }
      & docker compose run --rm -e RAILS_ENV=test web bundle exec rspec
      if ($LASTEXITCODE -eq 0) { Save-Passed 'rspec' } else { $failed += 'rspec' }

      Write-Host '==> pnpm check'
      $pnpm.WaitForExit()
      Get-Content -LiteralPath $pnpmLog, "$pnpmLog.err" -ErrorAction SilentlyContinue | Write-Host
      if ($pnpm.ExitCode -eq 0) { Save-Passed 'pnpm check' } else { $failed += 'pnpm check' }
      Remove-Item -LiteralPath $pnpmLog, "$pnpmLog.err" -ErrorAction SilentlyContinue
    } else {
      if ($frontend -and -not (Test-Check 'pnpm check' $pnpmCheck)) { $failed += 'pnpm check' }
      if (-not $failed -and ($backend -or $buildOutput) -and
          -not (Test-Check 'rspec' { docker compose run --rm -e RAILS_ENV=test web bundle exec rspec })) {
        $failed += 'rspec'
      }
    }
  }

  if ($failed) { throw "$($failed -join ' and ') failed. Nothing was pushed." }
  if (-not ($frontend -or $backend)) { Write-Host '==> Only docs or scripts changed: no checks to run' }
  Write-Host "Checks passed for $sha" -ForegroundColor Green
}

# --- 4. Push and open the pull request ----------------------------------------------------------
Write-Host "==> Pushing $branch"
Invoke-Git push -u origin HEAD

$json = Invoke-Gh pr list --head $branch --base develop --state open --json 'number,url,title' | Out-String
$pr = $json | ConvertFrom-Json | ForEach-Object { $_ } | Select-Object -First 1

if ($pr) {
  $number = $pr.number
  $url = $pr.url
  $edit = @()
  if ($Title) { $edit += '--title', (ConvertTo-NativeArgument $Title) }
  if ($BodyFile) { $edit += '--body-file', $BodyFile }
  if ($edit) {
    Write-Host "==> Updating pull request #$number"
    Invoke-Gh pr edit $number @edit | Out-Null
  }
  if (-not $Title) { $Title = $pr.title }
} else {
  if (-not $Title) { $Title = Invoke-Git log -1 --no-merges '--format=%s' origin/develop..HEAD }
  $temporary = $null
  if (-not $BodyFile) {
    $temporary = [IO.Path]::GetTempFileName()
    $commits = @(Invoke-Git log --reverse --no-merges '--format=- %s' origin/develop..HEAD)
    [IO.File]::WriteAllText($temporary, ($commits -join "`n"))
    $BodyFile = $temporary
  }
  Write-Host '==> Opening the pull request'
  try {
    $output = Invoke-Gh pr create --base develop --head $branch --title (ConvertTo-NativeArgument $Title) --body-file $BodyFile
  } finally {
    if ($temporary) { Remove-Item -LiteralPath $temporary }
  }
  # @($output), because -match on a single string returns True or False instead of the matching lines.
  $url = @(@($output) -match '/pull/\d+')[-1]
  if (-not $url) { throw "gh did not return the pull request's URL. Check it on GitHub." }
  $number = [int]($url -replace '^.*/pull/(\d+).*$', '$1')
}
Write-Host "Pull request #$number`: $url" -ForegroundColor Green

if (-not $Merge) { return }

# --- 5. Merge -----------------------------------------------------------------------------------
Write-Host "Squash-merge #$number '$Title' ($($sha.Substring(0, 7))) into develop"
if (-not $Yes -and (Read-Host 'Continue? [y/N]') -notmatch '^[yY]') { Write-Host 'Cancelled.'; return }

# GitHub needs a moment after a push to see the commit and to work out whether it can be merged.
for ($i = 0; $i -lt 15; $i++) {
  $state = Invoke-Gh pr view $number --json 'mergeable,headRefOid' | Out-String | ConvertFrom-Json
  if ($state.mergeable -ne 'UNKNOWN' -and $state.headRefOid -eq $sha) { break }
  Start-Sleep -Seconds 2
}
if ($state.mergeable -eq 'CONFLICTING') { throw "Pull request #$number has conflicts with develop. $url" }

Write-Host '==> Merging'
# --match-head-commit refuses the merge if someone pushed in the meantime.
Invoke-Gh pr merge $number --squash --subject (ConvertTo-NativeArgument "$Title (#$number)") --match-head-commit $sha

$merged = (Invoke-Gh pr view $number --json state | Out-String | ConvertFrom-Json).state
if ($merged -ne 'MERGED') { throw "Pull request #$number is $merged, not merged. The branch was not deleted. $url" }

Sync-Develop

# Delete each copy of the branch only if it still is what was merged. GitHub may have deleted its own.
$remote = Invoke-Git ls-remote origin "refs/heads/$branch"
if ($remote) {
  if ($remote.StartsWith($sha)) {
    Write-Host "==> Deleting $branch on GitHub"
    Invoke-Git push origin --delete $branch
  } else {
    Write-Warning "$branch on GitHub has commits that were not merged, so it was kept."
  }
}
if ((Invoke-Git rev-parse "refs/heads/$branch") -eq $sha) {
  Write-Host "==> Deleting local $branch"
  # -D because git doesn't see a squash-merged branch as merged.
  Invoke-Git branch -D $branch
} else {
  Write-Warning "Local $branch has commits that were not merged, so it was kept."
}
Write-Host "==> Merged #$number. You are on develop." -ForegroundColor Green
