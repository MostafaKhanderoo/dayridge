# Dayridge for Android

[All guides](README.md) · [Local profiles](profiles.md) · [Build guide](development.md)

Install Dayridge.apk on Android 10 or later with an up-to-date Android System WebView. Use the project's release file and review the system installer prompt. This is a direct APK distribution outside Google Play. The app uses the embedded planner offline with no internet permission. Navigation stays in the app. Use the sidebar to switch profiles.

## Save your work

Version 1.3.0 (version code 6) includes [Notes](notes.md), starts with an empty planner and [cleans up old examples](storage.md). Install over the previous version using the existing signing identity to retain local profiles.

Planner data lives in the app's WebView storage. Export each profile from Settings using the Android document picker. Export laps separately as CSV. There is no Android JSON restore interface or cloud sync. Clearing app storage or uninstalling removes local records. For updates, install a newer APK with the same package name and signing key over the existing installation. Do not uninstall to work around an update error.

## Build and verification

[MainActivity.java](../android/MainActivity.java) serves bundled assets from an internal HTTPS origin, blocks file access and exposes the export picker. [AndroidManifest.xml](../android/AndroidManifest.xml) declares the launcher and minimum API 29. [build.ps1](../android/build.ps1) packages the built web app, compiles Java and DEX, aligns and signs the APK.

The first build creates a private PKCS12 key and Windows user-protected password under %LOCALAPPDATA%\Dayridge\Signing. Keep these out of source control. Arrange a secure recoverable signing-key backup before changing Windows accounts or machines. The protected password depends on the originating Windows environment. A new key cannot update existing installs. Increase versionCode for each new public build.

Check the signature, launch offline on a compatible device, create a task, restart, switch profiles and save a JSON export. Verify that updating in place preserves the records.
