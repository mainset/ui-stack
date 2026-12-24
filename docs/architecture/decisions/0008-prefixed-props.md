# 0008. Props have a prefix

|            |                               |
| ---------- | ----------------------------- |
| **Date**   | 2026-03, confirmed 2026-11-15 |
| **Status** | accepted                      |

## Context

A component takes native attributes and the props of the parts it's made of. `size`, `color`, `title` and `label`
already mean something in HTML, and would mean two things on a button.

## Decision

Each part has a short prefix: `srf`, `ctl`, `txt`, `btn`. A native attribute keeps its name.
[The rules](../props-and-recipes.md#why-props-have-prefixes).

## Consequences

- No collisions, and every native attribute works.
- A codebase can be searched and changed with a regular expression.
- It looks unusual, and a prefix has to be learned. Autocomplete groups them, which helps.

## Also considered

- **Plain names** (`size`, `variant`): nicer to read in an example. Each collision then needs an exception, and an
  exception has to be remembered.
