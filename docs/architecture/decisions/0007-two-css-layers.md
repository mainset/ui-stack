# 0007. How it works and how it looks are separate files

|            |            |
| ---------- | ---------- |
| **Date**   | 2026-11-16 |
| **Status** | accepted   |

## Context

The rule that aligns an icon stood next to the one that colors it. So a redesign could break the layout, and a fix for
right-to-left pages could change the look.

## Decision

Every element has `{element}-normalize.scss` for structure, states and direction, and `{element}.scss` for the look. A
test fails when a color, a font, a radius, a shadow or a motion is in the first.

## Consequences

- A redesign edits one kind of file. The new look of 0.5 was the first proof.
- `styles/normalize.css` is a headless library for free.
- Some selectors are written twice.

## Also considered

- **One file, with comments**: what we had.
- **Headless components in React, styles elsewhere**: the same split at another place, but plain HTML loses the structure.
