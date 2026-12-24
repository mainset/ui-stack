# 0006. Browsers from 2021 are supported

|            |            |
| ---------- | ---------- |
| **Date**   | 2026-11-15 |
| **Status** | accepted   |

## Context

Our products have to run on older phones and computers. A missing feature in CSS doesn't degrade: an unknown at-rule or
selector drops the whole block.

## Decision

Chrome and Edge 88, Firefox 78, Safari 14.1: the first with `gap` in flexbox, without which every layout needs a
second version. The build fails on anything newer that an old browser wouldn't survive.

## Consequences

- No `@layer`, `:has()`, `color-mix()`, `oklch()`, container queries, `<dialog>` or Popover API. Each has a
  [replacement here](../css-rules.md#browsers).
- Derived colors are computed by us, so contrast can be guaranteed instead of hoped for.
- Some CSS is longer than it would be today. Worth a look once a year: the list only gets shorter.

## Also considered

- **The last two versions**: less code for us, and a broken page for people who can't update.
- **Polyfills**: CSS ones are slow and incomplete.
