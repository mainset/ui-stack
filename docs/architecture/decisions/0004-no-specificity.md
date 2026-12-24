# 0004. Components have no specificity

|            |                                                         |
| ---------- | ------------------------------------------------------- |
| **Date**   | 2026-11-15                                              |
| **Status** | accepted; replaces cascade layers, which we built first |

## Context

An app has to be able to override anything, with one class, in any load order: bundlers and micro-frontends don't
promise an order.

## Decision

Every component rule is inside `:where()`, so its specificity is 0. Utilities and tones are plain classes
([the table](../css-rules.md#no-specificity)).

## Consequences

- Any app class wins. There is no `!important` in the library or in the docs.
- The order inside our own stylesheet decides between our rules, so we keep it by hand.
- An app's global `button { … }` wins too, which isn't always wanted.
- The Sass is a bit noisy: `#{options.where($button)}`.

## Also considered

- **`@layer`**: says it better, and it was our first version. A browser without it drops everything inside, and we support
  those ([0006](./0006-browsers-from-2021.md)). Worth another look when the oldest browser is from 2022.
- **BEM and care**: every override becomes a competition.
