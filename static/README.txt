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

Open Small steps on a task to add, edit, reorder, and complete steps. Local
templates suggest steps for general tasks, writing, and studying. Today shows
the first unfinished step and counts completed tasks and steps separately.

Calendar shows task deadlines and events in a Monday–Sunday week view.
Events can repeat weekly, end on a chosen date, and have individual edits or
deletions. Overlapping events show warnings. Dates and times follow the
device's local clock.

Tasks and events are saved in browser storage for the current site and browser
profile. Download a JSON backup from Settings to keep a copy outside the
browser. Restoring a backup replaces the current tasks and events after
confirmation.

For private hosted AI suggestions, see the setup instructions in the
repository-root README.md. Back up data before moving to a different site
address, then restore it on the new site.

Start web development in the repository-root index.html. The separate Expo
project is available for future mobile work.
