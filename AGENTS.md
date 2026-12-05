Next-ish is currently developed as a standalone web app. Prioritize accessibility, responsive layouts, performance, and cross-browser compatibility. The separate Expo/React Native app remains in the repository for future mobile work.

## Web app

- The repository-root `index.html` contains the web app's HTML, CSS, and JavaScript. Open it directly in a browser to run it. No installation or build step is required.
- Web navigation uses URL hashes handled in `index.html`. Calendar events and task deadlines appear in a Monday–Sunday week view.
- Tasks, their small steps, and events are stored together in browser `localStorage` for the current site and browser profile. Preserve existing task records, legacy completion migration, recurring-event exceptions, and backup compatibility when changing the data model. The current planner and backup format uses version 2 and accepts version 1. Dates, event times, and daily completion counts use the user's local calendar day and clock.
- Today recommends an important unfinished task first, then the earliest due date, with undated tasks last. It presents the first unfinished step and counts completed tasks and steps separately. Finishing all steps completes the parent. Unchecking or adding an unfinished step reopens it.
- Offline suggestions use built-in templates. Users review, edit, and select suggestions before adding them. AI suggestions are requested only by an explicit user action.
- The optional private AI backend is `worker/index.mjs`, configured by `wrangler.toml`. It validates Cloudflare Access JWTs for every request, limits each allowed identity to five AI requests per UTC day, and keeps the OpenAI key server-side. `scripts/prepare-web.cjs` generates the Worker's isolated static assets. See `README.md` for setup and migration details.
- `static/README.txt` documents running and hosting the web app.
- Verify web changes in a browser, including affected interactions and responsive or keyboard behavior when relevant. The Expo lint and TypeScript commands below check the Expo project and do not validate the inline web app code.
- Inspect `git status` before editing and preserve existing changes. Keep changes focused and use the existing app structure unless the task calls for restructuring it.

## Checks

Run lint and typecheck before declaring any task done.

```bash
npx expo lint
npx tsc --noEmit
node tests/calendar.test.cjs
node tests/steps.test.cjs
node tests/worker.test.mjs
```

## Retained Expo app

The files under `src/app/`, `src/components/`, and `src/data/` belong to the Expo app. `package.json`, `app.json`, `App.tsx`, and `index.ts` also support the retained Expo project. Its package scripts, including `npm run web`, start Expo and do not run the standalone `index.html` app.

The following instructions apply when working on the Expo app.

### Expo documentation

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

### Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

### Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

### Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

### Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Agent skills

### Issue tracker

Issues are tracked in this repository's GitHub Issues. See `docs/agents/issue-tracker.md`.

### Triage labels

Use the default triage label vocabulary. See `docs/agents/triage-labels.md`.

### Domain docs

This repository uses a single-context glossary and ADR layout. See `docs/agents/domain.md`.
