Next-ish — web app

Open index.html directly in a browser. It contains all HTML, CSS, and JavaScript;
there are no dependencies, build commands, or external assets.

Hosting: upload index.html to the public root of any static host. Navigation uses
URL hashes, so no server redirects are needed. Serve with HTTPS for deployment.

Use Tasks to add a task by name. You can mark it Important or add a due date
and a time estimate. Today recommends important unfinished tasks first, then
uses the earliest due date within each priority. You can finish the suggested
task or check off tasks in Due Today. Today's completion count follows your
local calendar day and updates when you uncheck a task.

Open Small steps on a task to add, edit, reorder, and complete steps. Choose
the General, Writing, or Studying template to review suggestions locally.
The first unfinished step appears on Today. Completing all steps completes
the task. Completing a parent with unfinished steps requires confirmation
and completes those steps. Unchecking a step or adding an unfinished step
reopens its parent. Today counts finished tasks and steps separately.

Calendar shows task deadlines and events in a Monday–Sunday week view.
Events can repeat weekly, end on a chosen date, and have individual edits or
deletions. Overlapping events show warnings. Dates and times follow the
device's local clock.

Tasks and events are saved in browser storage for the current site and browser
profile. Download a JSON backup from Settings to keep a copy outside the
browser. Restoring a backup replaces the current tasks and events after
confirmation.

## Hosted planner accounts and sync

The standalone planner opens without an account. To enable account sync on a
Cloudflare deployment, provision a D1 database named `next-ish-planners` and
replace the placeholder database ID in the Wrangler configuration. Apply the
migration with `npx wrangler d1 migrations apply next-ish-planners --remote`.
Use `--local` for a disposable local database.

Create a hostname-based Cloudflare Access application protecting
`/account/*` and `/api/suggestions` on the deployment host. Enable email
one-time PIN and allow only the owner's email. Keep the planner shell public
so it can open before sign-in. Set a seven-day Access application session to
start and verify renewal and sign-out in the deployed environment. Set the
Worker's `CF_ACCESS_TEAM_DOMAIN`, `CF_ACCESS_AUD`, and `ALLOWED_EMAIL`
secrets. If using multiple Access applications, the Worker routes need tokens
with the configured audience. Deploy the Worker after confirming the target.

In Settings, select **Sign in with email**. After signing in, review the
browser and account planners and confirm any transfer. On a new device, sign
in while online so the planner can download and cache its shell. Test two
devices by transferring existing data, editing offline, reconnecting, and
resolving a conflict. Keep a downloadable backup during rollout. A real
Cloudflare deployment and two-device email sign-in still require verification.

The first implementation stores an account-scoped planner snapshot, conflict
versions, and per-device retry receipts together in D1. Conditional writes
prevent concurrent devices from silently replacing each other. The sync
protocol sends snapshots and caps each request at 2 MiB and stored account
state at 900 KiB. Larger planners or heavier traffic will need incremental
changes and finer-grained storage. Record changes and capacity findings in
the backend specification issue.

## Optional AI suggestions

The Worker requests suggestions from OpenAI only when you select **Suggest
with AI**. It sends the task title, due date, and estimate, disables response
storage, and allows five requests per email per UTC day. Offline templates
remain available. For a later live AI rollout, set the server-side
`OPENAI_API_KEY` and configure the agreed $5 monthly OpenAI project limit
with hard enforcement. The default model is `gpt-6-luna`, configurable
through `OPENAI_MODEL`. The selected model needs Responses API structured
output and `reasoning.effort: none`.

Before moving to the hosted URL, download a backup from the current site.
Restore it in Settings on the hosted site. Browser storage is scoped to the
site address. The new backup format includes steps and the existing event
exceptions; older versions of the app cannot read the new format.

Use a Node version with built-in `node:sqlite` for the Worker tests.
Run `node tests/steps.test.cjs`, `node tests/calendar.test.cjs`, and
`node tests/worker.test.mjs` to check step behavior, calendar behavior, and
the Worker's authentication, quota, and response handling.

For browser sync regressions, install Python Playwright and its Chromium
browser, run `node scripts/prepare-web.cjs`, then start
`node tests/browser-sync-server.mjs` in one terminal. From another terminal,
run `python tests/browser-sync.py` and `python tests/browser-sync-stale.py`.
The test server uses an in-memory database and simulated sign-in.

Start web development in the repository-root index.html. The separate Expo
project is available for future mobile work.

## Development handoff

The current browser data and backups use planner format version 2. Existing
version 1 planners and backups can be read and are written as version 2
after a save or restore. The retained Expo app is separate from the web app.

After backend setup is complete, refresh the standalone web planner with a
more modern visual design.
