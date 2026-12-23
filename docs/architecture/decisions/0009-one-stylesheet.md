# 0009. One stylesheet per page, loaded by the app

|            |                                               |
| ---------- | --------------------------------------------- |
| **Date**   | 2026-12-07                                    |
| **Status** | accepted; replaces one CSS file per component |

## Context

Each element's CSS was imported by its module. So the bundler decided the order of the rules, and every micro-frontend of
a page brought its own copy of them.

## Decision

Components import no CSS. The app, or the shell of a micro-frontend, loads `styles/index.css` once.

## Consequences

- The order is ours, so rules without specificity are safe ([0004](./0004-no-specificity.md)).
- One file, cached once, shared by every micro-frontend.
- A page downloads CSS it doesn't use. That makes the size of the whole a budget
  ([growth](../growth.md#rules-for-getting-bigger)).
- An app that forgets the import has no styles at all, which is at least noticed at once.

## Also considered

- **CSS per component**: smallest for one page; the order can't be relied on.
- **A scan of the app's code for used classes**: possible later, as an option of `buildStylesheet()`.
