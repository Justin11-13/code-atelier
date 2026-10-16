$ErrorActionPreference = 'Stop'
$appRoot = Split-Path -Parent $PSScriptRoot
$manifestPath = Join-Path $appRoot '.cache\desktop\latest.json'
if (-not (Test-Path -LiteralPath $manifestPath)) { throw 'Run pnpm desktop:build first.' }
$manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
$executablePath = [IO.Path]::GetFullPath($manifest.executable)
$outputRoot = [IO.Path]::GetFullPath((Join-Path $appRoot 'desktop-dist')) + [IO.Path]::DirectorySeparatorChar
if (-not $executablePath.StartsWith($outputRoot, [StringComparison]::OrdinalIgnoreCase) -or
    [IO.Path]::GetFileName($executablePath) -ne 'Code Atelier.exe' -or
    -not (Test-Path -LiteralPath $executablePath -PathType Leaf)) {
    throw 'The desktop app path is invalid. Run pnpm desktop:build again.'
}
$desktopPath = [Environment]::GetFolderPath('DesktopDirectory')
$shortcutPath = Join-Path $desktopPath 'Code Atelier.lnk'
$shell = New-Object -ComObject WScript.Shell
$shortcut = $shell.CreateShortcut($shortcutPath)
$launcherPath = Join-Path $PSScriptRoot 'launch-hidden.vbs'
if ((Test-Path -LiteralPath $shortcutPath) -and -not $shortcut.Arguments.Contains($launcherPath) -and
    -not $shortcut.TargetPath.StartsWith($outputRoot, [StringComparison]::OrdinalIgnoreCase)) {
    throw "A different shortcut already exists at $shortcutPath. It was not changed."
}
$shortcut.TargetPath = $executablePath
$shortcut.Arguments = ''
$shortcut.WorkingDirectory = Split-Path -Parent $executablePath
$shortcut.WindowStyle = 1
$shortcut.Description = 'Code Atelier - Programming learning workspace'
$shortcut.IconLocation = $executablePath + ',0'
$shortcut.Save()
Write-Output "Created: $shortcutPath"
