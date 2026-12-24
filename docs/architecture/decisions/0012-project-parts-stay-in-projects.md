# 0012. What knows a product stays in that product

|            |                |
| ---------- | -------------- |
| **Date**   | 2026-12        |
| **Status** | accepted (0.5) |

## Context

Parts of our own services had entered the library: a table of DNS records, a list of recovery codes, a preview of an
email, sessions and protected routes. Nobody else could use them, everyone downloaded them, and the services couldn't change
them without a release.

## Decision

The library keeps what can be described without naming a product ([the test](../layers.md#what-enters-the-library)).
Three parts were made general instead: `UsageMeter` became `Meter`, `SecretValue` and `ConfirmDialog` lost their
assumptions. The rest moved out, and so did what nobody used.

## Consequences

- `@mainset/react` no longer knows a router or a session. Who is signed in is state of the app
  ([how](../../../packages/react/docs/state.md#who-is-signed-in)).
- The apps copy a few files once ([list](../../migration/0.5.md#parts-that-left)).
- The next service will build its own parts first, which is slower on the day and right in the year.

## Also considered

- **A third package for our services**: a good idea when two of them share such a part. Today each has one user.
