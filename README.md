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

## Private hosted AI suggestions

The Worker has been implemented and tested locally with mocked OpenAI and
Access responses. It has not been deployed or tested with real credentials.
The $5 OpenAI project limit must be configured in the OpenAI dashboard.
Confirm the Cloudflare account, Worker target, and deployment authorization
before deploying.

The optional Cloudflare Worker serves the planner and requests suggestions
from OpenAI only when you select Suggest with AI. It sends the task title,
due date, and estimate. The Worker uses a private API key, disables OpenAI
response storage, and allows five requests per email per UTC day. Failed
provider requests count toward the allowance. The default model is
`gpt-6-luna` and can be changed with the `OPENAI_MODEL` Worker variable.
The selected model must support the Responses API, structured output, and
`reasoning.effort: none`. Offline templates remain available without AI.

To configure a private deployment:

1. Set up a Cloudflare account, Zero Trust, and an OpenAI API project. Set
   the OpenAI project monthly spend limit to $5 with hard enforcement.
   Enforcement is not instantaneous.
2. Run `npx --yes wrangler@latest deploy` from the repository root. The
   Worker denies access until the following configuration is complete.
3. In Cloudflare Access, protect the Worker's production and preview URLs.
   Allow only your email address and enable email one-time PIN sign-in.
   Record the Access team domain and application's audience tag.
4. Set Worker secrets with `npx --yes wrangler@latest secret put NAME` for
   `OPENAI_API_KEY`, `CF_ACCESS_TEAM_DOMAIN` (the hostname such as
   `example.cloudflareaccess.com`), `CF_ACCESS_AUD`, and `ALLOWED_EMAIL`.
   Enter each value interactively. Never commit credentials.
5. Visit the protected site, sign in, and verify both task management and
   AI suggestions. The Worker verifies the signed Access token on every
   request, including static assets, and rejects an unknown identity.

Before moving to the hosted URL, download a backup from the current site.
Restore it in Settings on the hosted site. Browser storage is scoped to the
site address. The new backup format includes steps and the existing event
exceptions; older versions of the app cannot read the new format.

Run `node tests/steps.test.cjs`, `node tests/calendar.test.cjs`, and
`node tests/worker.test.mjs` to check step behavior, calendar behavior, and
the Worker's authentication, quota, and response handling.

Start web development in the repository-root index.html. The separate Expo
project is available for future mobile work.

## Development handoff

As of December 1, 2026, work is on the local `feature/small-steps` branch,
with `master` as the pre-feature reference. The feature and Worker changes
are uncommitted. Check `git status` before making changes or switching
branches. No Cloudflare deployment or live OpenAI request has been verified.

The current browser data and backups use planner format version 2. Existing
version 1 planners and backups can be read and are written as version 2
after a save or restore. The retained Expo app is separate from the web app.
