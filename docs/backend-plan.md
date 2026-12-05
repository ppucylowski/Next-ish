# Backend transition plan

Status: early design. The details are being decided through discussion.

## Agreed direction

- The initial user is the owner, with an intended path to supporting more users later.
- The first milestone gives the user an account and synchronizes existing tasks, small steps, and calendar events across devices.
- Live AI deployment follows the first milestone.
- Target Cloudflare's free tier and use a $5 monthly OpenAI spending guardrail for live AI testing.
- The planner remains available for viewing and editing offline. Changes synchronize when connectivity returns.
- On first sign-in, offer to transfer the browser's existing planner data into the account, with review and confirmation. Downloadable backups remain available.
- Sign in with a one-time code sent by email.
- The planner can be used without an account, with its data kept on that device until the user chooses to connect an account.
- Synchronize edits to different tasks and events automatically. When devices change the same item in conflicting ways, preserve both versions and ask the user which to keep. This also applies when one device deletes an item that another edits.
- Combine changes to different fields of the same item when they can be merged safely. Ask the user to resolve incompatible changes.
- When a device and an account both have planner data, show both collections and require confirmation before merging them.
- Flag possible duplicates during a transfer and let the user decide whether to keep both or use one.
- At sign-out, offer to keep the local planner copy or remove it from that device. Synchronized account data remains available for the next sign-in.
- Warn about unsynchronized edits before sign-out and keep them on the device for later synchronization. Removing a local copy with waiting edits requires a separate confirmation explaining that those edits will be discarded.
- Keep the rest of the planner usable while an item has an unresolved conflict. Resolve that item's conflict before editing it further.
- Show sync status when changes are waiting, a conflict needs attention, or synchronization fails.
- Deletions synchronize across devices. A deletion that conflicts with an offline edit requires user resolution.
- Continue to support downloadable backups and manual restore. Explain that restoring replaces the current planner and synchronizes that replacement to other devices.
- Event times follow each device's local clock, including after travel to a different time zone.
- Preserve offline edits made on other devices when a backup is restored, and review any resulting conflicts when those devices reconnect.
- Synchronize the full planner, including completion history, recurring events and their individual edits or deletions, and task-step ordering.
- Keep a trusted personal device signed in between visits until the session expires or the user signs out. The session lifetime remains to be decided with the sign-in provider.
- Ask before transferring a retained local planner into a different account on the same device.
- Sync automatically while the app is open and connected, including on reopening and reconnecting. Changes made while the app is closed sync when it next opens.
- Require a connection for a new device's first sign-in and initial planner download. After that, the planner can be used offline.
- Initially allow only the owner's email to sign in. Keep each account's planner separate to support future users.
- Let the user review and choose between conflicting versions, including a deletion when applicable. Synchronize the selected result to the other devices.
- Preserve all conflicting versions when more than two devices make incompatible changes. If another version arrives during review, refresh the review and ask for confirmation again.
- Continue to accept version 1 and version 2 planner backups, converting older backups to the current format during restore.
- Signing in on a replacement device or after clearing browser storage downloads the latest synchronized planner. Changes that never synchronized depend on the original device or a backup.
- Regain account access through the sign-in email for the first milestone. Changing the email is a later account-management feature.
- Provide a way to permanently delete the account's synchronized planner data with clear confirmation. Local copies and downloaded backups require separate handling.
- An offline device must not automatically recreate a deleted account planner. On reconnect, ask whether to keep its local copy or deliberately begin syncing it as a new planner.
- Deleting synchronized planner data leaves the sign-in account available. Account deletion is a later feature.
- Downloading backups remains a manual action in the first milestone.
- A seven-day Cloudflare database recovery window after deletion is acceptable. Explain that window on the deletion screen, alongside the separate handling of local copies and downloaded backups.
- Investigate Cloudflare Access email codes for sign-in, protecting the sync service while allowing the planner itself to open without signing in. Validate the session and offline experience before making this a final technical decision.
- Use Cloudflare D1 for synchronized planner storage in the first milestone. Keep local edits available and show a sync failure when the service is unavailable, including when free-tier limits are reached.
- The backend can read planner data for synchronization and conflict resolution. Restrict access to the user's account and use an encrypted connection. End-to-end encryption is outside the first milestone.
- If a session expires offline, allow local editing and keep changes waiting until the user signs in again and synchronization resumes.
- Merge changes to different small steps automatically. Preserve incompatible changes to the same step or its position for review.
- If devices reorder a task's steps incompatibly, show both orders for the user to choose from while preserving safely merged step content.
- Keep a task with an unresolved conflict visible throughout the planner, with editing and completion controls disabled until the conflict is resolved.

## Milestone acceptance

Verify sign-in on two devices, transfer of an existing planner, offline edits, reconnection and synchronization, and resolution of a conflict.

## Current starting point

Planner data is stored in each browser. The existing Worker provides an optional private AI backend and has been tested locally with mocked responses. The repository records no deployment or test with real credentials.

The details of conflict resolution, handling unsynchronized changes, and the backend data design remain open decisions.
