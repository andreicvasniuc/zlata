<#
.SYNOPSIS
  Checks the current branch, pushes it and opens a pull request to develop; with -Merge, squash-merges it.
.DESCRIPTION
  Needs the GitHub CLI (gh), logged in with write access. Never commits: commit your work first.
  The checks depend on what the branch changes:
    client/ or public/build/   .\build.ps1 -Check, then pnpm check
    backend files              rspec and rubocop, in Docker
    public/build/              also rspec (its specs check the build manifest)
    only docs or scripts       none
  Playwright tests are not included. An open pull request for the branch is reused.
.PARAMETER Title
  Pull request title. Default: the existing pull request's title, or else the last commit's subject.
.PARAMETER BodyFile
  File with the pull request description. Default for a new one: the list of the branch's commits.
.PARAMETER Merge
  Squash-merge the pull request, update develop and delete the branch here and on GitHub.
.PARAMETER SkipChecks
  Don't run the checks. Only for a commit that already passed them.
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

  if ($frontend) {
    Write-Host '==> Checking the committed build'
    # Throws if public/build is stale. It also switches to the Node version that pnpm needs.
    & "$PSScriptRoot/build.ps1" -Check
    # The build writes LF over files that autocrlf checked out as CRLF, so git would report them as modified
    # (and -Merge would refuse to run). The content is the same, so this only refreshes git's index.
    Invoke-Git add --update public/build
    Push-Location client
    try {
      Invoke-Check 'pnpm check' { corepack pnpm check }
    } finally {
      Pop-Location
    }
  }
  if ($backend -or $buildOutput) {
    Invoke-Check 'rspec' { docker compose run --rm -e RAILS_ENV=test web bundle exec rspec }
  }
  if ($backend) {
    Invoke-Check 'rubocop' { docker compose run --rm web bin/rubocop }
  }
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
