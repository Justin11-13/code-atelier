Option Explicit
Dim shell, fs, nodePath, launcher, command
Set shell = CreateObject("WScript.Shell")
Set fs = CreateObject("Scripting.FileSystemObject")
If WScript.Arguments.Count > 0 Then
  If WScript.Arguments(0) = "--error" Then
    If WScript.Arguments.Count > 1 Then MsgBox WScript.Arguments(1), 48, "Code Atelier"
    WScript.Quit 1
  End If
End If
nodePath = "node.exe"
If WScript.Arguments.Count > 0 Then nodePath = WScript.Arguments(0)
launcher = fs.BuildPath(fs.GetParentFolderName(WScript.ScriptFullName), "launch-app.mjs")
command = Chr(34) & nodePath & Chr(34) & " " & Chr(34) & launcher & Chr(34)
On Error Resume Next
shell.Run command, 0, False
If Err.Number <> 0 Then MsgBox "Cannot start Code Atelier. Check Node.js and the shortcut path.", 48, "Code Atelier"
