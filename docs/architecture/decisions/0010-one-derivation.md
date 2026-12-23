# 0010. The build and the browser derive colors with the same code

|            |            |
| ---------- | ---------- |
| **Date**   | 2026-11-16 |
| **Status** | accepted   |

## Context

One brand color has to give seven roles in two schemes. The build did that in Sass. A browser can't run Sass, and a second
implementation in JavaScript would always look slightly different.

## Decision

`deriveToneRoles()` is one TypeScript function. Codegen calls it for the stylesheet, `createTheme()` in the browser. A
test compares the two results.

## Consequences

- `createTheme()` with the built-in colors returns the built-in values, exactly.
- Contrast is part of the derivation: text is moved until it has 4.5:1. So any picked color gives a readable page.
- Color math ships to browsers that use it, about 5 KB.

## Also considered

- **`color-mix()` in CSS**: no code at all, but too new ([0006](./0006-browsers-from-2021.md)), and it can't check
  contrast.
