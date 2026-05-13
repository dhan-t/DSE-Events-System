$MasterIP = "192.168.0.84:5173"
$URL = "http://$MasterIP"

echo "🚀 Launching KESys via Edge WebView..."

$Args = @(
    "$URL",
    "--app=$URL",
    "--unsafely-treat-insecure-origin-as-secure=$URL",
    "--user-data-dir=$env:TEMP\kesys_temp",
    "--ignore-certificate-errors"
)

Start-Process "msedge.exe" -ArgumentList $Args