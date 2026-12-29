# GitHub Pages and platform status

[All guides](README.md) · [Change history](changes.md)

The [Windows x64 installer](windows.md) and [Android APK](android.md) ship as release assets. The two download links at the top of the project README resolve against the latest stable GitHub release. Attach Dayridge-Setup-x64.exe and Dayridge.apk under these exact names. Verify public downloads against the SHA-256 hashes of the tested files. Keep the signing key, browser records, personal exports and build intermediates private.

The Pages workflow publishes only the web build. Each installation uses [local profiles](profiles.md) with no server account. Publishing source code does not upload those records.

## Manual publishing

1. Confirm the intended GitHub repository and authenticated access. Check `git remote -v` before pushing. Keep this project separate from the older Bash project.
2. Run the [build and tests](development.md). Review and commit the source and matching documentation. Push the reviewed revision to the intended repository.
3. The snapshot includes a sample workflow in docs/pages.yml. To enable it, copy it into .github/workflows/pages.yml using a GitHub account with workflow permission. Choose **GitHub Actions** as the repository's Pages source. From Actions run **Publish web app** on main.
4. Verify the deployed URL, styles, icons, calendar and timer controls. Data from a local preview stays in its original browser origin. See [Local data](storage.md).

[pages.yml](pages.yml) uses manual dispatch, Ubuntu and Node 22. It installs locked dependencies, builds, runs tests, uploads **dist/** and deploys to the github-pages environment. The workflow requests read access to contents and write access for Pages and identity tokens. Pushes alone do not trigger deployment.

The [public source repository](https://github.com/MostafaKhanderoo/dayridge) uses main. [Releases](https://github.com/MostafaKhanderoo/dayridge/releases) are separate from optional Pages deployment.
