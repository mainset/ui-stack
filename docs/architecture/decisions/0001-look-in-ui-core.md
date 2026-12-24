# 0001. The look lives in ui-core, the behaviour in react

|            |          |
| ---------- | -------- |
| **Date**   | 2026-03  |
| **Status** | accepted |

## Context

The library started as React components with their own Sass. Its class names were hashed (`ms-button-cJXhFs`), so the CSS
was useless without our JavaScript: to another framework, a server template or a plain page.

## Decision

`@mainset/ui-core` has the tokens, the CSS and the class names, and knows no framework. `@mainset/react` renders
those classes and adds behaviour. It has no colors of its own.

## Consequences

- The look works everywhere, and is documented as plain HTML.
- A new adapter (Vue, web components) would be a thin package.
- An element is two pieces of work, in two packages, released together.

## Also considered

- **Styles inside the React components** (CSS-in-JS, CSS modules): one place to look, but one framework only, and
  runtime styles are slow to change.
- **Utility classes in the markup**: no CSS to write, but the design then lives in every app's markup, where it can't be
  changed at once.
