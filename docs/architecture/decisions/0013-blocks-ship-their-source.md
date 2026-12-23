# 0013. The source of a block is in the package

|            |                |
| ---------- | -------------- |
| **Date**   | 2026-12        |
| **Status** | accepted (0.5) |

## Context

A sign-in page or a price table almost fits, and then needs one thing more. With props for everything a block becomes a
form with forty options.

## Decision

Blocks are ordinary components with few props. Their source is in the npm package, `src/blocks`, made of public
elements, so it can be copied into an app and changed. Whole screens, in `apps/templates`, are only meant to be copied.

## Consequences

- A block can stay small. "Copy it" is an answer.
- A copied block no longer gets our fixes. What it's made of still does.
- A block may only import what an app could import, which keeps it honest.

## Also considered

- **Everything is copied** (as shadcn/ui does): free to change, but a fix in a button then has to be merged by hand in
  every app.
- **A command that copies** (`npx … add sign-in`): the same result with a tool to maintain. Possible later.
