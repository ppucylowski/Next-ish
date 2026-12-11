---
name: Next-ish
description: Day Signal gives the standalone planner a calm lilac ground and a clear teal cue for the next action.
colors:
  ink: "#251f3a"
  muted: "#5b536c"
  accent: "#493878"
  selection: "#e8e0f5"
  canvas: "#f3f1f8"
  paper: "#fff"
  line: "#ded8e8"
  control: "#91869f"
  action: "#256358"
  action-surface: "#e4f0eb"
  rail: "#251f3a"
  rail-text: "#eee9fa"
  rail-hover: "#3c324f"
  rail-focus: "#cbb6fb"
  danger: "#8b3028"
typography:
  display:
    fontFamily: '"Rethink Sans",system-ui,sans-serif'
    fontSize: "2rem"
    fontWeight: 750
    lineHeight: 1.04
    letterSpacing: "0em"
  action-title:
    fontSize: "1.25rem"
    lineHeight: 1.2
    letterSpacing: "-.02em"
  headline:
    fontSize: "1.2rem"
    lineHeight: 1.35
    letterSpacing: "-.015em"
  title:
    fontSize: "1rem"
    fontWeight: 650
  body:
    fontFamily: 'system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif'
    fontSize: "1rem"
    lineHeight: 1.5
  label:
    fontSize: ".875rem"
  button:
    fontWeight: 650
  time:
    fontSize: ".875rem"
    fontWeight: 650
  day-tag:
    fontSize: ".85rem"
    fontWeight: 700
  route-label:
    fontSize: ".8125rem"
  route-label-wide:
    fontSize: ".95rem"
  route-label-selected:
    fontWeight: 700
rounded:
  file-button: ".35rem"
  progress: ".375rem"
  route: ".5rem"
  button: ".55rem"
  field: ".6rem"
  notice: ".8rem"
  panel: ".875rem"
spacing:
  control-gap: ".5rem"
  panel-gap: ".7rem"
  row-gap: ".75rem"
  panel-inset: "1rem"
  section-gap-compact: "1.2rem"
  section-gap: "1.6rem"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.paper}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    padding: ".5rem .85rem"
  button-secondary:
    backgroundColor: transparent
    textColor: "{colors.accent}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    padding: ".5rem .85rem"
  button-action:
    backgroundColor: "{colors.action}"
    textColor: "{colors.paper}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    padding: ".5rem .85rem"
  button-remove:
    backgroundColor: transparent
    textColor: "{colors.danger}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    padding: ".5rem .85rem"
  field-text:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.field}"
    padding: ".55rem .7rem"
  file-picker-button:
    backgroundColor: "{colors.selection}"
    textColor: "{colors.accent}"
    typography: "{typography.button}"
    rounded: "{rounded.file-button}"
    padding: ".2rem .6rem"
  route-link:
    textColor: "{colors.rail-text}"
    typography: "{typography.route-label}"
    rounded: "{rounded.route}"
    padding: ".35rem .15rem"
  route-link-hover:
    backgroundColor: "{colors.rail-hover}"
  route-link-selected:
    backgroundColor: "{colors.selection}"
    textColor: "{colors.ink}"
    typography: "{typography.route-label-selected}"
    rounded: "{rounded.route}"
  commitment-panel:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: ".8rem 1rem"
  form-panel:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "{spacing.panel-inset}"
  next-action:
    backgroundColor: "{colors.action-surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
  calendar-day-tag:
    textColor: "{colors.muted}"
    typography: "{typography.day-tag}"
  progress-track:
    backgroundColor: "{colors.selection}"
    rounded: "{rounded.progress}"
    height: ".65rem"
  progress-value:
    backgroundColor: "{colors.action}"
  completion-message:
    backgroundColor: "{colors.action}"
    textColor: "{colors.paper}"
    rounded: "{rounded.notice}"
    padding: ".7rem 1rem"
---

# Design System: Next-ish

## Overview

**Creative North Star: "Day Signal"**

A cool lilac canvas and dark ink navigation give the planner a stable frame. Clear headings, white grouping surfaces, and ruled rows make the day's information easy to scan. The teal action panel brings one manageable task or small step forward.

Keep the interface steady while people work. Use familiar controls, visible focus, and inline disclosures that expose choices at the point of use. Completion has a quiet acknowledgment and the page holds its place as the next action changes.

**Key Characteristics:**

- Lilac canvas with a continuous dark ink navigation frame
- Purple controls and route selection with teal reserved for action and progress
- Flat surfaces, thin rules, and aligned tabular figures
- Immediate state changes and compact completion feedback

## Colors

The palette pairs cool lavender neutrals with dark purple controls and a distinct teal for action and progress.

### Primary

- **Purple Accent** (`accent`) colors links, filled standard buttons, outlined controls, checkboxes, timestamps, and focus outlines.
- **Lilac Selection** (`selection`) fills the current route, hovered chooser options, the progress track, and the file picker button. Dark ink text keeps the selected route legible.

### Secondary

- **Deep Teal** (`action`) fills the next-action completion button and confirmation message and colors progress marks and daily counts.
- **Pale Teal** (`action-surface`) is the background of the next-action panel. Its heading remains dark ink.

### Neutral

- **Dark Ink** (`ink`, `rail`) is the main text color and the navigation background.
- **Muted Ink** (`muted`) carries dates, supporting details, empty-state text, and calendar deadline tags.
- **Lilac Canvas** (`canvas`) sits beneath page content. **White Paper** (`paper`) distinguishes forms and commitment groups.
- **Divider Lilac** (`line`) separates rows and outlines groups. **Field Stroke** (`control`) gives inputs a stronger edge.
- **Rail Text**, **Rail Hover**, and **Rail Focus** provide the light text, dark hover surface, and lavender focus outline on ink navigation.
- **Brick Red** (`danger`) marks destructive controls and storage warnings.

**The Teal Signal Rule.** Use teal for the current action and completion feedback. Keep navigation and everyday controls purple.

## Typography

Rethink Sans gives the route titles their shape. The standalone HTML embeds a 750-weight subset under the SIL Open Font License, scoped to the shipped English route titles. The system sans-serif stack handles body copy, controls, and item titles.

- **Display** names the page using `clamp(2rem,5vw,3.5rem)`, a tight line height, and the font's default letter spacing. It falls back to system UI and then sans-serif.
- **Action title** leads the teal panel using `clamp(1.25rem,3vw,1.8rem)`. A small step takes this role when present, with its parent task in supporting text.
- **Headline and title** distinguish sections, group labels, and individual items. Section headings use the headline token. Task and event titles use the title weight and wrap as needed.
- **Body and label** keep ordinary copy at the body size and supporting metadata at the smaller label size. Use the same type family for fields and controls.
- **Dates, times, and counts** use tabular numerals. Timed rows give the time a distinct column where the layout allows.

**The Tabular Figures Rule.** Use tabular figures for the current date, times, and daily counts so changing values remain easy to scan.

## Layout

The workspace centers within a `71rem` maximum including gutters. Horizontal padding scales with `clamp(1rem,4vw,3.5rem)`. Section gaps are `1.6rem` and tighten to `1.2rem` on small screens. Forms use a `1rem` inset and action groups wrap at a `.5rem` gap.

At `42rem`, commitment and Settings groups can sit in two equal columns. Calendar days pair a `10rem` date column with a flexible content column. On narrower screens, these groups stack, calendar event times sit above titles, and Calendar's three week controls share an equal-width row above Add event. Today's short timed rows keep their time and title columns.

At `58rem`, the dark navigation becomes a sticky `12.5rem` left rail with a wordmark and vertically stacked routes. Below that point, the five routes share a fixed bottom bar. Content padding and scroll padding reserve space for the bar and device safe area. Source order stays consistent as groups stack.

## Elevation & Depth

Color and thin dividers establish depth. White forms and commitment groups sit flat against the lilac canvas. The tint distinguishes the next-action panel, while the dark rail frames the workspace.

- **Button hover** uses an inset `0 0 0 2px currentColor` shadow on hover-capable devices.
- **Completion message** uses `0 .2rem .8rem #202d2930` while it floats above the bottom of the workspace.

**The Flat Surface Rule.** Use a tint or a thin divider to group content. Reserve the floating shadow for completion feedback.

## Shapes

Panels use softly rounded corners (`.875rem`). Controls are slightly tighter, with a `.55rem` button radius, `.6rem` field radius, and `.5rem` route radius. White groups and fields use a one-pixel outline. Lists use one-pixel rules between rows. Completion checkboxes retain their native shape.

## Components

### Buttons

Standard actions use a purple fill and white label. Adjacent secondary actions use a purple outline and transparent background. The completion action inside the teal panel has a matching teal fill and border. Destructive controls use a transparent fill and brick red text. Most buttons use the same `2.75rem` minimum height and `.5rem .85rem` padding, with tighter horizontal padding for row controls. Hover reinforces the edge with an inset stroke. Keyboard focus uses a `3px` purple outline offset by `3px`. Disabled buttons use `.55` opacity.

### Fields and disclosures

White form fields use the stronger field stroke and a `2.75rem` minimum height. Labels sit above their fields. Restore backup keeps the native file picker and styles its inner button with a lilac fill and purple text. The task title and submit button share a flexible capture row, while date, estimate, and importance sit behind a native disclosure when adding a task. Saved task rows place the checkbox and title on one line with supporting details below. Their small steps expand inline. Completed task titles get a muted color and a strike-through alongside the checked box.

### Navigation

The ink frame keeps route labels light and shows the current route with a lilac fill, bold dark text, and `aria-current="page"`. Inactive links use a darker lifted tone on hover and a light lavender outline on keyboard focus. Route links are at least `3rem` high in both layouts.

### Panels and calendar rows

White commitment groups use thin borders, compact rows, and a group label. The task form uses the same white surface and adds room for labels and disclosures. Calendar days use open rows separated by horizontal rules. Today's date is purple. Compact uppercase tags mark tasks as due or done, and purple tabular times identify calendar events.

### Next action and feedback

The teal panel gives the current action its own heading, supporting details, and a completion button. When other tasks are available, an outlined button reveals alternatives inline. Choosing an option updates the same panel immediately. A compact teal confirmation appears temporarily after completion. Progress keeps task and small-step totals distinct and styles the native task progress meter with a lilac track and a teal fill.

## Do's and Don'ts

- **Do** preserve the current route's fill, weight, and accessible selected state together.
- **Do** let action groups and long task or event titles wrap at narrow widths.
- **Do** keep visible keyboard focus across controls and navigation.
- **Don't** give routine buttons or navigation a teal fill.
- **Don't** add automatic transitions or animation to a change in the next action.
- **Don't** lift resting forms and lists with drop shadows.
