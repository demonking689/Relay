param([switch]$BraveOnly)
$ErrorActionPreference='Stop'
$id=(Get-Content -LiteralPath "$PSScriptRoot\id.txt" -Raw).Trim()
$manifest=Join-Path $PSScriptRoot 'host.json'
$data=@{name='local.relay.diagnostics';description='Relay diagnostics';path=(Join-Path $PSScriptRoot 'relay.exe');type='stdio';allowed_origins=@("chrome-extension://$id/")}
[IO.File]::WriteAllText($manifest,($data|ConvertTo-Json),[Text.UTF8Encoding]::new($false))
$targets = 'Google\Chrome','Microsoft\Edge','BraveSoftware\Brave-Browser'
if($BraveOnly){$targets=@("BraveSoftware\Brave-Browser")}
foreach($browser in $targets){
 $key=[Microsoft.Win32.Registry]::CurrentUser.CreateSubKey("Software\$browser\NativeMessagingHosts\local.relay.diagnostics")
 $key.SetValue('',$manifest)
 $key.Close()
}
Write-Host "Registered for this Windows user. Load the extension folder in your browser."

