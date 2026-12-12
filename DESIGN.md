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

<!-- impeccable:design-map -->
Name: Next-ish
Colors: primary: accent #493878; secondary: action #256358; tertiary: danger #8b3028; neutral: ink #251f3a; primary: selection #e8e0f5; primary: rail-focus #cbb6fb; secondary: action-surface #e4f0eb (+8 more in the sidecar)
Fonts: Rethink Sans (display); system-ui (body)
Spacing: control-gap .5rem, panel-gap .7rem, row-gap .75rem, panel-inset 1rem, section-gap-compact 1.2rem, section-gap 1.6rem
Radius: file-button .35rem, progress .375rem, route .5rem, button .55rem, field .6rem, notice .8rem, panel .875rem
North Star: "Day Signal"
Rules:
- The Teal Signal Rule. Use teal for the current action and completion feedback.
- The Tabular Figures Rule. Use tabular figures for the current date, times, and daily counts so changing values remain easy to scan.
- The Flat Surface Rule. Use a tint or a thin divider to group content.
Elevation:
- Button hover uses an inset 0 0 0 2px currentColor shadow on hover-capable devices.
- Completion message uses 0 .2rem .8rem #202d2930 while it floats above the bottom of the workspace.
Don't:
- Don't give routine buttons or navigation a teal fill.
- Don't add automatic transitions or animation to a change in the next action.
- Don't lift resting forms and lists with drop shadows.
Do:
- Do preserve the current route's fill, weight, and accessible selected state together.
- Do let action groups and long task or event titles wrap at narrow widths.
- Do keep visible keyboard focus across controls and navigation.
Full: .impeccable/design-full.md (read a section when you need its detail)
