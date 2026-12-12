# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Next-ish prioritizes people with ADHD and people who need support with executive function. They use it to organize everyday commitments and get started when deciding what to do next feels difficult.

## Product Purpose

Next-ish helps people turn a list of tasks and events into one manageable next action. A useful planning session ends with the user knowing which task or small step to start.

## Positioning

Today recommends one unfinished task based on importance and due date, then shows its first unfinished small step when it has one. Users can still see the rest of their commitments in Tasks and in a Monday–Sunday Calendar. The planner works without an account, and task breakdown can use built-in templates offline.

## Operating Context

The standalone planner runs from the repository-root `index.html` on desktop and mobile browsers. The separate Expo app is retained for future native work. See `README.md` for the web entry point and hosting instructions and `GLOSSARY.md` for planner terminology.

## Capabilities and Constraints

- Tasks can have small steps, and Calendar shows task deadlines and events, including recurring events and exceptions. Dates, event times, and completion counts follow the user's local day and clock.
- The planner stores data locally. Hosted email sign-in and account sync are optional. Users review transfers, duplicates, and conflicts before choosing what to keep. Manual backup and restore remain available, including support for older backups.
- Suggestions are optional and reviewable before they become small steps. Built-in templates work offline. AI suggestions run only when the user asks for them.

## Product Principles

1. Make the next action easy to find, even when the rest of the plan is unfinished.
2. Let users break work down when it helps, and keep task and small-step progress distinct.
3. Keep planning available without a sign-in or a reliable connection.
4. Give users control when suggestions, backups, transfers, or conflict choices would change their planner.

## Accessibility & Inclusion

Prioritize people with executive-function needs when deciding how much information and how many decisions to present at once. Preserve keyboard operation, accessible status messages, responsive layouts, and cross-browser compatibility.
