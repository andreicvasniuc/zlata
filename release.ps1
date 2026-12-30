<#
.SYNOPSIS
  Updates develop from GitHub and deploys it to Heroku.
.DESCRIPTION
  deploy.ps1 pushes the local develop without comparing it with GitHub. This script first brings the local
  branch to the same commit as GitHub, shows the last commits, then calls deploy.ps1, which asks for
  confirmation. Leaves you on develop.
.PARAMETER App
  Heroku app name (default: zlata).
#>
[CmdletBinding()]
param(
  [string]$App = 'zlata'
)

$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
. "$PSScriptRoot/script/git_helpers.ps1"

Assert-CleanTree
Sync-Develop

if ((Invoke-Git rev-parse develop) -ne (Invoke-Git rev-parse origin/develop)) {
  throw 'develop and origin/develop are not the same commit.'
}

Write-Host '==> Last commits on develop'
Invoke-Git log --oneline -5 develop

& "$PSScriptRoot/deploy.ps1" -Branch develop -App $App
