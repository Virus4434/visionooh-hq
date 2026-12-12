# Deep's Playbook - skills installer for Claude Code (Windows PowerShell).
#   irm https://raw.githubusercontent.com/Virus4434/visionooh-hq/main/public/kit/install.ps1 | iex
# Existing skills with the same name are never overwritten.
$ErrorActionPreference = "Stop"
$zipUrl = "https://github.com/Virus4434/visionooh-hq/archive/refs/heads/main.zip"
$dest = Join-Path $HOME ".claude\skills"
$tmp = Join-Path $env:TEMP ("deep-playbook-" + [guid]::NewGuid())
New-Item -ItemType Directory -Force -Path $dest, $tmp | Out-Null
Invoke-WebRequest -Uri $zipUrl -OutFile "$tmp\kit.zip"
Expand-Archive "$tmp\kit.zip" -DestinationPath $tmp
$src = Get-ChildItem $tmp -Recurse -Directory -Filter skills | Where-Object { $_.Parent.Name -eq 'kit' } | Select-Object -First 1
$added = 0; $skipped = 0
foreach ($d in Get-ChildItem $src.FullName -Directory) {
  $target = Join-Path $dest $d.Name
  if (Test-Path $target) { Write-Host "skip  $($d.Name) (already exists)"; $skipped++ }
  else { Copy-Item $d.FullName $target -Recurse; Write-Host "added $($d.Name)"; $added++ }
}
Remove-Item $tmp -Recurse -Force
Write-Host "`nDone: $added added, $skipped skipped. Open Claude Code and say: start here"
