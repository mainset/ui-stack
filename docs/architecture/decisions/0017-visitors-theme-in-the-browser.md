# 0017. A visitor’s theme is stored with its CSS

|            |                |
| ---------- | -------------- |
| **Date**   | 2026-12        |
| **Status** | accepted (0.5) |

## Context

A visitor's own colors are known only in their browser. The server renders the built-in ones, and the page would change
color a moment after it appears.

## Decision

`saveTheme()` stores the theme and the CSS made from it in `localStorage`. An inline script of one line writes that CSS
before the first paint. When the app starts, the theme is computed again, so an old stylesheet doesn't survive an
upgrade.

## Consequences

- No flash, and the script in the `<head>` doesn't need `createTheme()`.
- A stored theme is a few kilobytes.
- It belongs to one browser. For an account, store the theme object in your database and render it on the server.

## Also considered

- **A cookie**: the server could read it, but a theme is bigger than a cookie should be, and static sites have no server.
- **Only the brand color, computed in the `<head>`**: 5 KB of script that blocks the first paint.
