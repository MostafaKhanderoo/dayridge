# Notes

[All guides](README.md) · [Backups](storage.md)

Choose **Notes → Add note** in the sidebar. Write your text, optionally enter a title (up to 160 characters), then choose **Save note**. Leave **No goal** selected for a standalone note. Closing the editor discards unsaved edits.

Select a [time goal](time-goals.md) or [daily goal](daily-goals.md) in the editor, or start from **Add note** on the goal page to select it automatically. A note can belong to one goal and appears both there and in Notes. Writing “Walked for 30 minutes” leaves a 12/50 day goal at 12 days. Only a check-in advances it. Notes never add time or change streaks.

- Most recently saved notes come first. Search by title or text with **Ctrl+K**. Open a card with a tap, click or keyboard to read or edit it.
- Change the goal or choose **No goal** and save to move a note. Deleting a goal keeps its notes. **Delete note** asks for confirmation and has no undo.
- Blank text returns focus to the editor with an accessible error. If storage fails, keep the editor open and copy your text before retrying. English and Persian labels follow the app language. Text direction follows your writing.

## Storage and checks

Notes are plain text in the current [local profile](profiles.md). Each record in the planner’s notes array stores an ID, title, body, goal ID (empty for standalone) and last save time in milliseconds since the Unix epoch. Older planners without this array start with zero notes. Exports include the text. Windows import checks IDs, content, timestamps and goal references before replacing the selected planner. Importing an older backup replaces newer notes too. Back up first.

See [app.js](../web/app.js), [storage.js](../web/storage.js), [styles](../web/style.css) and [Persian labels](../web/persian.js). Run npm test for [browser coverage](../tests/planner.mjs) and node tests/windows-import.mjs for backup checks. Verify a standalone note after reload, link it to a goal, then delete that goal and reopen the note from Notes.
