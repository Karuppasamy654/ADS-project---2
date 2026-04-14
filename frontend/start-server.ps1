param(
  [int]$Port = 8000
)

$ErrorActionPreference = "Stop"

Write-Host "Starting Cartzilla frontend on http://localhost:$Port"
Write-Host "Tip: Open http://localhost:$Port/splash.html (or /index.html?fromSplash=true)"
Write-Host ""

# Serve from the frontend folder
Set-Location -Path $PSScriptRoot

try {
  # Prefer python if installed (most reliable, zero dependencies)
  python -m http.server $Port
} catch {
  Write-Host "Python was not found. Install Python 3, or run any static server from this folder." -ForegroundColor Yellow
  throw
}

