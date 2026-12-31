# Dayridge for Windows x64

[All guides](README.md) · [Storage](storage.md) · [Build guide](development.md)

## Install and transfer

1. In the browser profile and site where your tasks appear, pause Pomodoro and save any stopwatch time you want credited. Use **Settings → Export tasks, goals and lists**. Keep the dated JSON somewhere separate from the PC. Laps have their own CSV export and cannot be imported from CSV.
2. Run **Dayridge-Setup-x64.exe** on Windows x64 with .NET Framework 4.8 and Microsoft Edge WebView2 Runtime. This local build is unsigned. Verify its origin before opening. It uses a per-user Start menu shortcut and runs offline without Node or a preview server.
3. A fresh install opens an empty planner. To transfer an existing planner, choose **Settings → Import or restore planner JSON** (بازیابی از فایل JSON). Select your own export and check the counts. Confirm to replace the Windows planner. Cancel leaves it intact. Import does not merge or sync. The original browser records are separate.
4. Compare tasks, notes, goals, check-ins and preferences, then close and reopen Windows to verify them. For example, 12 saved check-in dates should still show 12 of 50 days. Keep your original export.

## Backups and recovery

The original files belong to Default. [New profiles](profiles.md) have a unique ID suffix before the file extension. **dayridge-profiles.json** maps names to IDs and stores the last selection. Back up the entire folder including this index. Confirm the selected profile before importing a planner.

Press Win+R and enter `%LOCALAPPDATA%\Dayridge\Data`. The current files are **dayridge-v1.json** and **dayridge-watch-v1.json**. They contain plain text. Close the app and copy the entire folder to a separate drive regularly. Protect these copies as personal information.

[storage.js](../web/storage.js) validates records and stops startup on unreadable data. [Dayridge.cs](../windows/Dayridge.cs) flushes a temporary file, compares its contents, then replaces the old file with a backup. Each file retains up to 30 rolling previous versions under normal cleanup. Pre-import copies marked **restore** are retained separately. The files are saved independently. Local history cannot protect against drive loss or every possible error.

If a write warning appears, export any changes before closing and check free space. On a read error, copy the folder first. Use the recovery button and select a known good JSON for the indicated key, typically the latest matching **previous** file. To revert an unwanted planner import use the matching **restore** copy in Settings. Restore a planner only from a trusted source.

## Update or remove

For the 1.2.1 [empty planner update](storage.md), close every open copy, run the new installer and use its refreshed Start menu shortcut to launch the new build. No data migration is needed.

Close Dayridge before rerunning [Setup](../windows/Setup.cs). Each installation extracts a fresh build under `%LOCALAPPDATA%\Programs\Dayridge` and updates the Start menu shortcut. Older builds remain there. To remove the app manually, close it and remove that program folder and Dayridge shortcut. Keep the separate data directory. No automatic updates or cloud account are involved.
