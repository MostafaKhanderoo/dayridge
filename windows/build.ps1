$ErrorActionPreference = 'Stop'
Set-Location "$PSScriptRoot\.."
$compiler = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
New-Item -ItemType Directory -Force release | Out-Null
if (!(Test-Path release\wv.zip)) {
    Invoke-WebRequest "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.2903.40/microsoft.web.webview2.1.0.2903.40.nupkg" -OutFile release\wv.zip
}
if ((Get-FileHash release\wv.zip).Hash -ne 'EF128016DD1E51C59178C827ED5B8AA3322C57AFA8675D930F8109505542AD74') { throw 'SDK checksum mismatch' }
Expand-Archive release\wv.zip release\wv -Force
$stage = "release\stage-" + [guid]::NewGuid()
New-Item -ItemType Directory $stage | Out-Null
Copy-Item dist "$stage\web" -Recurse
Copy-Item release\wv/LICENSE.txt,release\wv/NOTICE.txt,release\wv/runtimes/win-x64/native/WebView2Loader.dll $stage
$core = 'Microsoft.Web.WebView2.Core.dll'
$forms = 'Microsoft.Web.WebView2.WinForms.dll'
Copy-Item "release\wv/lib/net462/$core","release\wv/lib/net462/$forms" $stage
& $compiler /nologo /target:winexe /platform:x64 /out:$stage\Dayridge.exe /r:$stage\$core /r:$stage\$forms windows\Dayridge.cs
if ($LASTEXITCODE) {throw 'App compilation failed'}
Compress-Archive -Path "$stage\*" -DestinationPath release\app.zip -Force
& $compiler /nologo /target:winexe /platform:x64 /out:release\Dayridge-Setup-x64.exe /resource:release\app.zip,payload /r:System.IO.Compression.dll /r:System.IO.Compression.FileSystem.dll windows\Setup.cs
if ($LASTEXITCODE) {throw 'Installer compilation failed'}
Get-FileHash release\Dayridge-Setup-x64.exe
