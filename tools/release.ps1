param([Parameter(Mandatory=$true)][string]$SigningDirectory)
$ErrorActionPreference='Stop'
$null=New-Item -ItemType Directory -Path $SigningDirectory -Force
$directory=(Resolve-Path -LiteralPath $SigningDirectory).Path
$env:TFG_KEYSTORE=Join-Path $directory 'campus.p12'
$secret=Join-Path $directory 'campus.dpapi'
if (!(Test-Path -LiteralPath $secret)) {
    if (Test-Path -LiteralPath $env:TFG_KEYSTORE) { throw 'Recover the matching password file first.' }
    $random=New-Object byte[] 36
    $generator=[Security.Cryptography.RandomNumberGenerator]::Create()
    $generator.GetBytes($random)
    $generator.Dispose()
    ConvertTo-SecureString ([Convert]::ToBase64String($random)) -AsPlainText -Force | ConvertFrom-SecureString | Set-Content -LiteralPath $secret
    $newKey=$true
}
$pwdSecure=Get-Content -LiteralPath $secret | ConvertTo-SecureString
$env:TFG_PASSWORD=[System.Net.NetworkCredential]::new('', $pwdSecure).Password
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
    if ($newKey) {
        & keytool.exe -genkeypair -alias campus -keyalg RSA -keysize 3072 -validity 10000 -storetype PKCS12 -keystore $env:TFG_KEYSTORE -storepass:env TFG_PASSWORD -dname "CN=Telugu Funny Games"
        if ($LASTEXITCODE) { throw 'Key generation failed.' }
    }
    if (!(Test-Path -LiteralPath $env:TFG_KEYSTORE)) { throw 'Recover the original keystore first.' }
    & flutter.bat build apk --release --no-pub
    if ($LASTEXITCODE) { throw 'APK build failed.' }
    $null=New-Item -ItemType Directory -Force docs\downloads
    Copy-Item -LiteralPath 'build\app\outputs\flutter-apk\app-release.apk' -Destination 'docs\downloads\TeluguFunnyGames.apk'
    Get-FileHash docs\downloads\TeluguFunnyGames.apk
} finally {
    $env:TFG_PASSWORD=$null
    $env:TFG_KEYSTORE=$null
    Pop-Location
}
