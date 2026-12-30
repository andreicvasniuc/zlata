<#
.SYNOPSIS
  Updates develop from GitHub and creates a new branch from it.
.DESCRIPTION
  Stops if there are uncommitted changes to tracked files (new, untracked files stay in place), if the
  branch already exists locally or on GitHub, or if the local develop has commits that are not on GitHub.
  The branch is not pushed; .\pr.ps1 does that.
.PARAMETER Name
  Name of the new branch, e.g. feat/my-change.
.EXAMPLE
  .\new-branch.ps1 feat/my-change
#>
[CmdletBinding()]
param(
  [Parameter(Mandatory, Position = 0)]
  [string]$Name
)

$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
. "$PSScriptRoot/script/git_helpers.ps1"

# --branch also expands shorthands such as @{-1}, so the name must come back unchanged.
$checked = & git check-ref-format --branch $Name
if ($LASTEXITCODE -ne 0 -or $checked -ne $Name) { throw "'$Name' is not a valid branch name." }

Assert-CleanTree -Hint @"
If you already started working, take the changes with you:
  git stash -u
  .\new-branch.ps1 $Name
  git stash pop
"@

Invoke-Git fetch origin --prune
foreach ($ref in "refs/heads/$Name", "refs/remotes/origin/$Name") {
  & git show-ref --verify --quiet $ref
  if ($LASTEXITCODE -eq 0) { throw "Branch '$Name' already exists ($ref)." }
}

Sync-Develop
Invoke-Git switch -c $Name
Write-Host "==> On new branch $Name, starting from $(Invoke-Git log -1 '--format=%h %s')" -ForegroundColor Green
