# Starts Krishna Tiffin Centre Next.js Server on http://localhost:3000
$ErrorActionPreference = "Stop"

$portableNode = "C:\Users\PRINCE\.gemini\antigravity\brain\fb8352cb-10b2-4e2c-8687-ea9a07c8117a\scratch\node\node-v22.14.0-win-x64"
if (Test-Path $portableNode) {
  $env:PATH = "$portableNode;" + $env:PATH
}

Set-Location $PSScriptRoot
Write-Host "Starting Krishna Tiffin Centre on http://localhost:3000 (LAN accessible for Android/iPhone/Tablet) ..."
& node.exe .\node_modules\next\dist\bin\next start -H 0.0.0.0 -p 3000
