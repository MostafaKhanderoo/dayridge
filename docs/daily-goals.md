# Daily goals

[All guides](README.md) · [Change history](changes.md)

Choose **Add goal → Daily goal**, name the activity and enter a positive whole number of days (up to six digits). For a 50-day exercise goal, check in directly on Today or open the goal and select **Check in**. There is no need to create 50 tasks.

## Adjust the target

Open the goal from the sidebar, select the pencil and use **−** or **+** beside **Target days**. Each press changes the target by one within 1–999999 days. You can also type a number. Select **Save changes** to apply it or **Cancel** to discard it.

With three check-ins, reducing the target to two shows 3 / 2 days and marks the goal reached. Increasing it to four restores 3 / 4 days. The same dates and streaks remain, and today's check-in still counts only once.

## One check-in per day

Each unique goal and date pair contributes once to the color in [Today’s activity](activity.md). Check-ins appear separately from completed tasks and add no time.

- Each daily goal has its own `dates` array of local YYYY-MM-DD values. The control disables after today's check-in or when the target is reached. The `checkDay` handler also checks the goal type, date and target before writing.
- The total is the number of unique dates. Missing days never subtract from it. Changing the target preserves history. A completed goal remains on Today if checked today and can still be opened from the goals navigation later.
- Daily goals are excluded from task linking. Neither timer can add check-ins. Deleting a daily goal deletes its history after confirmation.

## Implementation and checks

See `goalForm`, `dailyCard`, `dailySection`, `earned` and `checkDay` in [app.js](../web/app.js). Check in once, reload and verify that another click cannot advance the same goal. Check a different goal on the same day. Verify both histories independently and inspect the [calendar and streaks](streaks.md).

Choose **Add note** on a goal to attach [notes](notes.md) without changing progress. Deleting the goal keeps the notes in Notes.
