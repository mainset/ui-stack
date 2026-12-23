# 0011. Components are stateless or stateful in the source, not in the import

|            |            |
| ---------- | ---------- |
| **Date**   | 2026-12-19 |
| **Status** | accepted   |

## Context

It matters to us whether a component has state: a server can render the others without a client script. It doesn't
matter to the person who imports it, and components change sides.

## Decision

Two folders, `stateless/` and `stateful/`. One entry, `@mainset/react/components`. Stateless may use `useId`, refs and
`cloneElement`; an effect, a timer, state or a context make it stateful.

## Consequences

- Moving a component isn't a breaking change.
- The folder says at once what kind of test a component needs.

## Also considered

- **Two entries**: honest, and every move breaks imports.
