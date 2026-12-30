<#
.SYNOPSIS
  Builds the frontend (client/) into public/build and reports whether the build output changed.
.DESCRIPTION
  Heroku never builds the frontend, so public/build is committed and must match client/src.
  Reads the Node version from client/.nvmrc. If the active Node is a different major version, it runs
  `nvm use <version>`. That is nvm's global switch (every terminal afterwards uses it), and nvm-windows
  may need an elevated terminal for it.
  Installs dependencies first if client/node_modules is missing.
  After the build it prints what changed under public/build, so you know to commit it with your source change.
.PARAMETER Check
  Build, then exit with an error if public/build differs from what is committed (stale build).
  Meant for a quick "is my committed build up to date?" check before .\deploy.ps1.
#>
[CmdletBinding()]
param(
  [switch]$Check
)

$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$client = Join-Path $PSScriptRoot 'client'

# --- Node ---------------------------------------------------------------------------------------
$wanted = (Get-Content (Join-Path $client '.nvmrc') -ErrorAction SilentlyContinue | Select-Object -First 1)
if (-not $wanted) { $wanted = '24' }
$wanted = $wanted.Trim().TrimStart('v').Split('.')[0]

# Major version of the active node, or $null when node can't be run (e.g. while nvm swaps its symlink).
function Get-NodeMajor {
  try {
    $v = (& node -v 2>$null)
    if ($LASTEXITCODE -ne 0 -or -not $v) { return $null }
    return $v.Trim().TrimStart('v').Split('.')[0]
  } catch {
    return $null
  }
}

if ((Get-NodeMajor) -ne $wanted) {
  if (-not (Get-Command nvm -ErrorAction SilentlyContinue)) {
    throw "Node $wanted is required (client/.nvmrc) but nvm was not found. Install Node $wanted."
  }
  Write-Host "==> nvm use $wanted"
  & nvm use $wanted
  if ($LASTEXITCODE -ne 0) {
    throw "nvm use $wanted failed. If it says the version is not installed, run 'nvm install $wanted'; nvm-windows may also need an elevated (admin) terminal."
  }
}
# nvm-windows swaps a symlink, which can take a moment to show up for this process.
for ($i = 0; $i -lt 10 -and (Get-NodeMajor) -ne $wanted; $i++) { Start-Sleep -Milliseconds 500 }
if ((Get-NodeMajor) -ne $wanted) { throw "Node $wanted is still not active after 'nvm use $wanted'. Open a new terminal and retry." }
Write-Host "Node $(& node -v)"

# --- Build --------------------------------------------------------------------------------------
Push-Location $client
try {
  if (-not (Test-Path 'node_modules')) {
    Write-Host '==> Installing dependencies'
    & corepack pnpm install --frozen-lockfile
    if ($LASTEXITCODE -ne 0) { throw "pnpm install failed (exit code $LASTEXITCODE)" }
  }

  Write-Host '==> Building (vue-tsc + vite build)'
  & corepack pnpm build
  if ($LASTEXITCODE -ne 0) { throw "pnpm build failed (exit code $LASTEXITCODE)" }
} finally {
  Pop-Location
}

# --- Report -------------------------------------------------------------------------------------
# Compare content, not line endings: with autocrlf on Windows git would otherwise flag unchanged files.
$changed = @(& git -c core.autocrlf=false diff --name-only --ignore-cr-at-eol -- public/build)
$untracked = @(& git ls-files --others --exclude-standard -- public/build)
$total = $changed.Count + $untracked.Count

if ($total -eq 0) {
  Write-Host 'public/build is identical to the committed build.' -ForegroundColor Green
  return
}

Write-Host "public/build changed ($($changed.Count) modified/deleted, $($untracked.Count) new). Commit it with your source change." -ForegroundColor Yellow
if ($Check) { throw 'public/build is out of date with client/src (see git status).' }
