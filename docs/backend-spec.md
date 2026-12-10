# Planner account and synchronization

## Problem Statement

My planner lives in one browser on one device. Moving to another device requires a manual backup and restore, and independently edited copies can diverge. I want to use the same planner across my devices, continue working without a connection, and keep control of existing data and conflicting changes.

## Solution

Add an optional account with email-code sign-in and automatic synchronization of the full planner. Keep the planner usable locally and offline. Help me transfer existing data, review duplicates and conflicts, understand synchronization status, and retain manual backups. Begin with a private rollout for the owner and Cloudflare's free tier. Live AI deployment follows this milestone.

## User Stories

1. As the owner, I want to use the planner without an account, so that I can keep my data local.
2. As the owner, I want to sign in with an emailed one-time code, so that I can use my planner across devices without another password.
3. As the owner, I want only my approved email to access the initial release, so that I can test privately.
4. As the owner, I want my account kept separate from future users' accounts, so that each planner remains private.
5. As the owner, I want a trusted device to remember my session between visits, so that I do not need a code every time.
6. As the owner, I want to regain access using my sign-in email, so that I can recover my planner.
7. As the owner, I want to transfer an existing browser planner after reviewing it, so that I retain my work when I start syncing.
8. As the owner, I want to confirm a transfer before it happens, so that I control changes to my account.
9. As the owner, I want to review local and account data when both exist, so that I can decide whether to merge them.
10. As the owner, I want to review possible duplicates and choose whether to keep both or one, so that similar titles do not cause accidental data loss.
11. As the owner, I want a retained local copy to require confirmation before transfer to a different account, so that I control which account receives it.
12. As the owner, I want my tasks, small steps and events synchronized, so that my devices show the same planner.
13. As the owner, I want completion history and step ordering synchronized, so that progress remains consistent.
14. As the owner, I want recurring events and their individual edits and deletions synchronized, so that calendar exceptions are preserved.
15. As the owner, I want changes to sync automatically while the app is open and connected, so that switching devices is convenient.
16. As the owner, I want synchronization to resume when I reopen the app or reconnect, so that waiting changes reach my other devices.
17. As the owner, I want to view and edit offline, so that a lost connection does not stop my work.
18. As the owner, I want a new device to download my planner after its first connected sign-in, so that it can subsequently work offline.
19. As the owner, I want an expired offline session to leave my planner editable, so that my work continues until I can sign in again.
20. As the owner, I want waiting edits retained if synchronization fails, so that an outage or free-tier limit does not lose them.
21. As the owner, I want to see waiting changes, failures and conflicts, so that I know when my devices are not in sync.
22. As the owner, I want independent changes to different items or safely mergeable fields combined, so that I do not resolve unnecessary conflicts.
23. As the owner, I want edits to different small steps combined when safe, so that independent work is preserved.
24. As the owner, I want incompatible changes to the same item preserved for review, so that one device does not silently overwrite another.
25. As the owner, I want all conflicting versions from multiple devices retained, so that I can choose with the full context.
26. As the owner, I want a deletion that conflicts with an edit reviewed, so that I can choose the correct outcome.
27. As the owner, I want competing small-step orders presented for selection, so that my intended sequence is retained.
28. As the owner, I want safely merged step content preserved when choosing an order, so that resolving order does not discard independent work.
29. As the owner, I want the rest of my planner usable while a conflict awaits review, so that I can continue other work.
30. As the owner, I want a conflicted task visible but unavailable for edits or completion until resolved, so that I do not add conflicting changes.
31. As the owner, I want the review refreshed if a newer version arrives, so that I confirm against current information.
32. As the owner, I want my chosen conflict outcome synchronized, so that devices converge.
33. As the owner, I want deletions synchronized, so that removed items do not reappear on other devices.
34. As the owner, I want event times to follow the local clock after travel, so that a 9:00 event remains at 9:00 locally.
35. As the owner, I want to download a backup manually, so that I have a separate copy of my planner.
36. As the owner, I want to restore version 1 and version 2 backups, so that existing backups remain usable.
37. As the owner, I want to be warned that a restore replaces my planner and syncs that replacement, so that I can make an informed choice.
38. As the owner, I want offline edits from other devices preserved and conflicts reviewed after a restore, so that later reconnection does not silently discard work.
39. As the owner, I want to choose whether to retain or remove my local copy at sign-out, so that I can use a personal or shared device appropriately.
40. As the owner, I want a warning and separate confirmation before discarding unsynchronized edits, so that I do not lose waiting work accidentally.
41. As the owner, I want to download my latest synchronized planner after losing a device or clearing browser storage, so that I can recover my data.
42. As the owner, I want to delete my synchronized planner with confirmation while retaining my account, so that I can start over.
43. As the owner, I want to understand the database recovery window and separate local copies and backups when deleting, so that I understand where data may remain.
44. As the owner, I want an offline device to ask what to do after account data deletion, so that it cannot silently recreate the deleted planner.
45. As the owner, I want to keep that old copy locally or deliberately sync it as a new planner, so that I control its future.
46. As the owner, I want the service to operate within Cloudflare's free tier for initial use, so that I can test without committing to a paid Workers plan.
47. As the owner, I want planner data protected by account authorization and an encrypted connection, so that another user cannot access it through the service.

## Implementation Decisions

- Extend the existing standalone planner, browser storage and Worker. Preserve direct local use and offline suggestion templates. The retained Expo app is outside this milestone.
- Use Cloudflare D1 for synchronized data and target the Workers free tier. Keep account data isolated even though the initial allowlist contains only the owner's email.
- Design the account, synchronization and data boundaries for growth beyond the initial user. Track capacity limits, scaling trade-offs and changes to these decisions as the implementation develops; avoid treating the initial allowlist as the permanent account model.
- The backend may read planner data. End-to-end encryption is outside this milestone. Use encrypted transport and enforce authorization on account operations.
- Investigate Cloudflare Access email one-time codes for the sync service. The existing Worker authenticates every request, including static assets, so the serving and authorization boundary must be adjusted or otherwise designed to allow local and unsigned planner use while protecting account operations. Validate sign-in, session renewal, sign-out and offline behavior before selecting the final integration.
- Use a durable local representation for planner state and pending changes. Preserve pending edits across reloads, connectivity loss, failures, retries and expired sessions. Synchronization resumes after reauthentication and connectivity return.
- Design synchronization for concurrent devices, duplicate delivery, interrupted operations and retries. Safely merge independent edits, preserve incompatible versions and deletion conflicts, and avoid silently overwriting data. Conflict resolution must reject or refresh a stale review when a new version arrives.
- Treat ordering conflicts explicitly and preserve safely merged step contents. Keep conflicting tasks visible and disable their editing and completion until resolution. Preserve existing task and small-step completion invariants and local-day counts.
- Synchronize the complete planner including task and step completion data, event recurrence and exceptions, step order and deletions. Preserve local-calendar-day and local-clock semantics.
- Make first-time transfer and merges explicit and reviewable, flag possible duplicates without treating a matching title as proof, and require consent before transfer into a different account.
- Allow edits while a transfer is in flight. Carry edits to retained items across any ID changes; if an excluded device item is edited after review, preserve the edited item separately.
- Continue to read existing planner and backup formats, including versions 1 and 2 and legacy completion migration. Restore is an explicit replacement that synchronizes while preserving subsequent offline edits for conflict review. Retain manual backup export.
- Warn about unsynchronized changes during sign-out. Retaining the local copy preserves waiting edits. Removing it requires separate confirmation when those edits would be discarded.
- Delete synchronized planner data after explicit confirmation without deleting the account. Prevent stale offline devices from automatically recreating deleted data and offer local retention or an explicit new planner. Explain the seven-day Cloudflare database recovery window and that local copies and downloaded backups are separate.
- Show accessible synchronization, waiting, failure and conflict states. Preserve existing responsive, keyboard and cross-browser behavior.
- On an index-only static host, omit account controls and Worker service-worker registration. Keep account recovery available for an existing account when its service is temporarily unavailable.
- Keep AI suggestions optional and user initiated. Live deployment and the agreed $5 monthly OpenAI guardrail are follow-up work.
- The exact database schema, sync contract, session lifetime and final sign-in provider remain design work. A newly connected device needs network access for first sign-in and download.

## Testing Decisions

- Prefer behavioral tests at the highest practical boundary. Verify user-visible results and persisted state rather than internal helper calls or storage layout.
- Exercise the existing planner entry points in browsers with two independent device contexts and controlled connectivity, covering local editing, transfer, automatic sync, offline recovery, sign-out, restore, deletion, conflicts, stale conflict reviews and session expiration. Include keyboard and responsive checks for affected flows.
- Exercise authenticated Worker request handling and persistence with a realistic local D1 environment, covering account isolation, validation, simultaneous edits, retry and duplicate delivery, partial failures, deletion and stale devices. Use provider test doubles where live identity or OpenAI credentials would otherwise be required.
- Use the existing Node planner tests for version compatibility, recurrence, exceptions and completion behavior, and the existing Worker request tests as prior art for authentication and error cases. Keep those regression checks and the repository's lint and typecheck commands passing.
- Validate the completed milestone on two devices with real sign-in, transfer of an existing planner, offline edits, reconnection and conflict resolution. Record what was verified in a deployed environment.

## Out of Scope

- Live AI deployment and OpenAI credential setup for this milestone.
- Public registration and general multi-user rollout, changing the sign-in email, and account deletion.
- End-to-end encryption, automatic downloadable backups, time-zone-specific events, and Expo or native mobile development.

## Further Notes

- The current planner data is browser-local. The existing AI Worker has been locally tested with mocked responses and a dry run, and no live deployment or real-credential test has been confirmed.
- Cloudflare D1 retains point-in-time recovery history for seven days on the free plan. Database recovery, browser copies and downloaded backups have different lifecycles.
- The existing $5 monthly OpenAI spending guardrail applies to later live AI testing and is separate from the Cloudflare Workers free tier.
- Browser-level planner tests, authenticated Worker tests and a final two-device check with real sign-in are the agreed test boundaries. Track later changes and their reasons in the issue and relevant project documentation.
