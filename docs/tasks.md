# Tasks and lists

[All guides](README.md) · [Change history](changes.md)

Use **Today** for the local date, **Upcoming** for later dates, **Important** for stars and **Completed** for finished work. **All tasks** also includes older unfinished tasks. A list groups tasks by color and name. A goal measures progress independently of the list.

## Working with tasks

Completing a task records the local date for [seven-day activity](activity.md), even if its scheduled date is different. Reopening removes that contribution.

- Add a title (up to 160 characters), optional notes, a date and optional start time. Choose a list and a time goal independently. See [Scheduling](scheduling.md) and [Time goals](time-goals.md).
- Click a title to edit it, the circle to toggle completion or the star to change importance. Search titles and notes with Ctrl K or Cmd K. Use sorting to put important tasks first or order by title.
- Delete a task from its actions menu. The Undo message lasts up to six seconds and can be replaced by another notification. Undo restores the original position and clears references to lists or goals that no longer exist.
- Deleting a list after confirmation clears its assignments. Tasks retain dates and remain in All tasks. New installations have no preset lists or tasks. Older profiles automatically drop untouched examples when opened. See [storage](storage.md) for what is kept.

## Implementation and checks

In [app.js](../web/app.js), `matches` selects records by view, `render` filters and sorts them, and `row` builds the task controls. The app checks for a new local day every 30 seconds.

Create a starred task for tomorrow, find it by a note, then complete and reopen it. Verify the Upcoming, Important and Completed views. Delete and undo the task, then remove its list and verify the task survives.
