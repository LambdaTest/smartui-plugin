---
name: check
description: Review the latest SmartUI build and report what changed visually, unexpected changes first. Use when the user asks to check, review or summarise a SmartUI build or visual diff. Never approves or rejects on its own.
argument-hint: "[project name or build id]"
---

Review the latest SmartUI build and report what changed visually.

1. If the user gave a build id (`$ARGUMENTS`), use it. Otherwise find the project with `smartui_list_projects` (by the name the user gave, or the `PROJECT_NAME` the repo uses) and get its latest build with `smartui_get_build`.
2. Call `smartui_get_review_next` and work through its groups. For a change that is not clear, read `smartui_get_change_evidence`; before calling a value dynamic, check `smartui_get_screenshot_history`.
3. Report a short table: screenshot, what changed, and whether it looks intended or unexpected. List unexpected changes first.
4. Do not approve, reject or add regions. If the user asks for that, the SmartUI server asks them to confirm each change.
