<#
.SYNOPSIS
  Git functions shared by new-branch.ps1, pr.ps1 and release.ps1. Dot-source it, don't run it.
#>

# Runs a native program, reading its output as UTF-8 (branch names, commit subjects and PR titles
# may not be ASCII), and throws if it fails.
function Invoke-Native([string]$Program, [object[]]$Arguments) {
  $encoding = [Console]::OutputEncoding
  try {
    [Console]::OutputEncoding = New-Object Text.UTF8Encoding $false
    & $Program @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Program $($Arguments -join ' ') failed (exit code $LASTEXITCODE)" }
  } finally {
    [Console]::OutputEncoding = $encoding
  }
}

function Invoke-Git { Invoke-Native git $args }

# Throws and lists the files if there are uncommitted changes to tracked files.
# -IncludeUntracked also counts new files; -Hint is added to the error message.
function Assert-CleanTree {
  param([switch]$IncludeUntracked, [string]$Hint)

  $untracked = if ($IncludeUntracked) { 'normal' } else { 'no' }
  $files = @(Invoke-Git status --porcelain "--untracked-files=$untracked")
  if ($files.Count -eq 0) { return }

  $message = "There are uncommitted changes:`n$($files -join "`n")"
  if ($Hint) { $message += "`n$Hint" }
  throw $message
}

# Switches to develop and brings it to the same commit as GitHub. Never resets, stashes or force-pushes.
function Sync-Develop {
  Write-Host '==> Updating develop'
  Invoke-Git fetch origin --prune
  Invoke-Git switch develop

  # --ff-only alone doesn't catch this: it succeeds when develop only has extra local commits.
  if ([int](Invoke-Git rev-list --count origin/develop..develop) -gt 0) {
    $commits = @(Invoke-Git log --oneline origin/develop..develop) -join "`n"
    throw "Local develop has commits that are not on GitHub:`n$commits`nKeep them on another branch (git switch -c <name>), then run: git branch -f develop origin/develop"
  }
  Invoke-Git merge --ff-only origin/develop
}
