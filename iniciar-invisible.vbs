Set WshShell = CreateObject("WScript.Shell")
' Obtener la ruta donde esta este script
scriptDir = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)
' Cambiar al directorio correcto
WshShell.CurrentDirectory = scriptDir
' Ejecutar el servidor de forma invisible (0 = oculto, 1 = normal, 7 = minimizado)
WshShell.Run "cmd /c node balanza-server.js", 0, False
