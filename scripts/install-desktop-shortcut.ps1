$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$desk = [Environment]::GetFolderPath('Desktop')
$path = Join-Path $desk 'Code Atelier.lnk'
$node = (Get-Command node.exe).Source
$chrome = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
foreach ($file in @($chrome, "$root\node_modules\vite\bin\vite.js", "$root\public\favicon.ico")) {
  if (!(Test-Path -LiteralPath $file)) { throw "Missing $file" }
}
New-Item -ItemType Directory -Force -Path "$root\.cache\desktop" | Out-Null
if (Test-Path -LiteralPath $path) {
  Copy-Item -LiteralPath $path -Destination "$root\.cache\desktop\shortcut-$([guid]::NewGuid()).lnk"
}
$l = (New-Object -ComObject WScript.Shell).CreateShortcut($path)
$l.TargetPath = "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
$l.WorkingDirectory = $root
$l.IconLocation = "$root\public\favicon.ico,0"
$l.Arguments = @'
-NoProfile -NonInteractive -WindowStyle Hidden -Command "try { $ErrorActionPreference='Stop'; $n='NODE_PATH'; function Ready { & $n scripts/launch-app.mjs | Out-Null; return $LASTEXITCODE -eq 0 }; if (!(Ready)) { Start-Process $n -ArgumentList 'node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5186 --strictPort' -WindowStyle Hidden -RedirectStandardError '.cache/desktop/web-error.log'; foreach ($i in 1..40) { Start-Sleep -Milliseconds 300; if (Ready) {break} } }; if (!(Ready)) {throw 'Check port 5186 and .cache/desktop/web-error.log'}; Start-Process 'CHROME_PATH' -ArgumentList '--app=http://127.0.0.1:5186' } catch { (New-Object -ComObject WScript.Shell).Popup($_.Exception.Message,0,'Code Atelier') }"
'@
$l.Arguments = $l.Arguments.Replace('NODE_PATH', $node.Replace("'", "''")).Replace('CHROME_PATH', $chrome)
$l.Save()
