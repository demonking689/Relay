@echo off
reg delete "HKCU\Software\Google\Chrome\NativeMessagingHosts\local.relay.diagnostics" /f
reg delete "HKCU\Software\Microsoft\Edge\NativeMessagingHosts\local.relay.diagnostics" /f
reg delete "HKCU\Software\BraveSoftware\Brave-Browser\NativeMessagingHosts\local.relay.diagnostics" /f
pause
