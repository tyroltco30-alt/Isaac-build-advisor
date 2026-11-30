@echo off
setlocal
cd /d "%~dp0"
powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; try { $node=Get-Command node.exe -ErrorAction SilentlyContinue; if (-not $node) { throw 'Node.js is required. Install Node.js, then double-click this launcher again.' }; $url='http://127.0.0.1:4185/'; function Test-App { try { $r=Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 1; return $r.StatusCode -eq 200 -and $r.Content.Contains('<title>Isaac Build Advisor</title>') } catch { return $false } }; if (-not (Test-App)) { $server=Join-Path (Get-Location) 'start-offline.cjs'; if (-not (Test-Path -LiteralPath $server)) { throw 'Extract the entire ZIP first, then double-click Isaac Build Advisor.cmd inside the extracted project folder.' }; $process=Start-Process -FilePath $node.Source -ArgumentList ([char]34+$server+[char]34) -WorkingDirectory (Get-Location).Path -WindowStyle Hidden -PassThru; $ready=$false; for ($i=0; $i -lt 20; $i++) { if (Test-App) { $ready=$true; break }; if ($process.HasExited) { break }; Start-Sleep -Milliseconds 250 }; if (-not $ready) { throw 'The local website could not start. Port 4185 may be occupied. Close the app using that port and try again.' } }; Start-Process $url } catch { Write-Host $_.Exception.Message -ForegroundColor Red; Read-Host 'Press Enter to close'; exit 1 }"
if errorlevel 1 exit /b 1
exit /b 0

