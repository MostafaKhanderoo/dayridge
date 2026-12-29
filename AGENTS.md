# Dayridge documentation policy

Write short, conversational commit messages that describe what changed in plain language. Keep each commit focused on one change.

After every project change, update documentation in the same work session and include it with the change. This applies to features, fixes, design, localization, data, tests, configuration and deployment.

1. Read [the documentation index](docs/README.md) and affected guides. Update each affected guide to describe the current behavior. For a new section, create a descriptive Markdown file under docs and link it from the index.
2. Explain what changed and why, user steps, defaults, limits, calculations, error handling, storage or migration effects, accessibility, language differences, relevant source files and verification steps wherever applicable. Add a concrete example for rules that affect progress.
3. Append a dated entry to [the history](docs/changes.md) for each change. Include previous and new behavior, linked guides, affected files, checks run, outcomes and remaining limitations. Preserve older entries. For documentation-only changes describe the documentation work once.
4. Update the root README when setup or user instructions change. Check relative links and run `git diff --check`. For app changes rebuild and run the relevant tests per [development](docs/development.md). Report skipped or blocked checks accurately.
5. Review the final diff for documentation coverage before handing off. Keep secrets and personal exports out of documentation. Distinguish local work from published releases.
