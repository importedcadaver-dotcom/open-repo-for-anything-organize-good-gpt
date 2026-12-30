# Read-only, stdout only. No paths, usernames, tokens, or config contents.
$ErrorActionPreference = 'Stop'
$names = @('git','node','npm','python','py','godot','blender','codex','ollama','uv','npx','dotnet','Unity','Inkscape','krita','ffmpeg','aseprite','freebuff')
$tools = foreach ($name in $names) {
  $cmd = Get-Command $name -ErrorAction SilentlyContinue
  [pscustomobject]@{name=$name; discovered=[bool]$cmd}
}
$disks = Get-PSDrive -PSProvider FileSystem | Where-Object { $_.Name -in @('C','D') } | ForEach-Object {
  [pscustomobject]@{drive=$_.Name; freeGiB=if ($null -ne $_.Free) {[math]::Round($_.Free/1GB,2)} else {$null}}
}
[pscustomobject]@{tools=@($tools); disks=@($disks); mcpHealth='not tested'; usage='not tested'} | ConvertTo-Json -Depth 4
