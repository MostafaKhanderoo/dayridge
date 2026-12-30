# Themes, layout and Persian

[All guides](README.md) · [Change history](changes.md)

Dark mode is the initial default. Use **Light Mode** or **Dark Mode** and **فارسی** or **English** in the sidebar, mobile header or Settings. Additional [profiles](profiles.md) copy the current preferences once and then save changes independently. The active name above Settings opens the profile picker.

## Interface

The sidebar footer uses a single-column grid. The tinted profile row has a directional arrow and truncates long names. Settings has its own full-width button below. Check both rows in the drawer and desktop sidebar. Verify the arrow reverses in Persian, the name stays within its row and Settings fits on one line.

The desktop sidebar becomes a drawer on small screens. The progress banner uses a [landscape](landscape.md) behind the view title and progress. Timer icons keep their dialogs out of the way until opened.

[app.js](../web/app.js) applies preferences and translates interface strings through [persian.js](../web/persian.js), falling back to English. Sample labels can be translated. User-entered names remain as written. Persian uses right-to-left layout, localized numerals and [Solar Hijri scheduling](scheduling.md). Duration entry accepts Persian, Arabic and Western digits.

[style.css](../web/style.css) defines shared layout and theme styles. Inter and Vazirmatn supply typography. Lucide supplies icons. License notices are in [public](../web/public/).

## Checks

Switch language and theme independently, reload and verify persistence. Check a long task name, mixed-script labels, timer dialogs and calendar arrows at 390 and 1280 pixels. Confirm there is no horizontal page overflow.
