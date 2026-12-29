$ErrorActionPreference = 'Stop'
Set-Location "$PSScriptRoot\.."
$env:JAVA_HOME = Split-Path (Split-Path (Get-Command javac.exe).Source)
$sdk = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { "$env:LOCALAPPDATA\Android\Sdk" }
$tools = "$sdk\build-tools\36.0.0"
$platform = "$sdk\platforms\android-35\android.jar"
$out = "release\android-" + [guid]::NewGuid()
New-Item -ItemType Directory -Force "$out\classes" | Out-Null
if (!(Test-Path dist/index.html)) { throw 'Build the web app first' }
& "$tools\aapt2.exe" compile --dir android/res -o "$out\res.zip"
if ($LASTEXITCODE) {throw 'Resource compilation failed'}
& "$tools\aapt2.exe" link -I $platform -A dist --manifest android/AndroidManifest.xml -o "$out\app.apk" "$out\res.zip"
if ($LASTEXITCODE) {throw 'Resource linking failed'}
javac --release 8 -classpath $platform -d "$out\classes" android/MainActivity.java
if ($LASTEXITCODE) {throw 'Java compilation failed'}
jar cf "$out\app.jar" -C "$out\classes" .
if ($LASTEXITCODE) {throw 'JAR failed'}
& "$tools\d8.bat" --min-api 29 --lib $platform --output $out "$out\app.jar"
if ($LASTEXITCODE) {throw 'DEX failed'}
jar uf "$out\app.apk" -C $out classes.dex
if ($LASTEXITCODE) {throw 'Packaging failed'}
& "$tools\zipalign.exe" -p 4 "$out\app.apk" "$out\aligned.apk"
if ($LASTEXITCODE) {throw 'Alignment failed'}
$keys = "$env:LOCALAPPDATA\Dayridge\Signing"
$key = "$keys\android.p12"
$pass = "$keys\password.dpapi"
New-Item -ItemType Directory -Force $keys | Out-Null
try {
    if (!(Test-Path $key) -and !(Test-Path $pass)) {
        $env:DAYRIDGE_SIGN = [guid]::NewGuid().ToString("N") + [guid]::NewGuid().ToString("N")
        ConvertTo-SecureString $env:DAYRIDGE_SIGN -AsPlainText -Force | ConvertFrom-SecureString | Set-Content $pass
        keytool -genkeypair -keystore $key -storetype PKCS12 -storepass:env DAYRIDGE_SIGN -alias dayridge -keyalg RSA -keysize 3072 -validity 12000 -dname "CN=Dayridge"
        if ($LASTEXITCODE) {throw 'Key generation failed'}
    }
    $env:DAYRIDGE_SIGN = [Net.NetworkCredential]::new('',(Get-Content $pass | ConvertTo-SecureString)).Password
    & "$tools\apksigner.bat" sign --ks $key --ks-pass env:DAYRIDGE_SIGN --out release/Dayridge.apk "$out\aligned.apk"
    if ($LASTEXITCODE) {throw 'Signing failed'}
} finally { Remove-Item Env:DAYRIDGE_SIGN -ErrorAction SilentlyContinue }
& "$tools\apksigner.bat" verify --verbose release/Dayridge.apk
if ($LASTEXITCODE) {throw 'Verification failed'}
Get-FileHash release/Dayridge.apk
