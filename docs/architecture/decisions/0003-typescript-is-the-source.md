# 0003. TypeScript is the source, the Sass is generated

|            |            |
| ---------- | ---------- |
| **Date**   | 2026-11-15 |
| **Status** | accepted   |

## Context

Options were declared in the types and again in Sass, and the two had drifted: `brdWidth="xs"` was typed and had no CSS.
A class without a rule fails silently.

## Decision

Tokens and options are written once, in TypeScript. `pnpm codegen` writes `_generated.scss` from them. An option
without CSS, or CSS without an option, fails the build. CI fails when the generated file is out of date.

## Consequences

- Types, runtime and CSS can't disagree.
- The build and `createTheme()` in the browser share the code that derives colors ([0010](./0010-one-derivation.md)).
- A generated file is committed, so a token change shows two diffs.
- Contributors have to know that `pnpm codegen` exists. `build` and `dev` run it.

## Also considered

- **Sass as the source, types generated from it**: Sass can't run in the browser, so runtime themes would need a
  second implementation.
- **A token tool** (Style Dictionary): good for many platforms. We have one, and need the options too.
