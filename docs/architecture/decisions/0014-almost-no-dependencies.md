# 0014. Almost no dependencies at runtime

|            |                               |
| ---------- | ----------------------------- |
| **Date**   | 2026-11-16, confirmed 2026-12 |
| **Status** | accepted                      |

## Context

Dates, comboboxes, focus traps and drag and drop all have libraries. Each brings its own API, its size and its
release schedule into every app.

## Decision

ui-core has none. react has one, `@floating-ui/react-dom`, for placing a popup. Date arithmetic, keyboard handling and
search are our own small modules, with tests.

## Consequences

- An app never has two versions of a date library because of us.
- We follow the WAI-ARIA patterns ourselves and have to test them ourselves. This is the real cost.
- A part that can't be done well in a few hundred lines isn't in the library.

## Also considered

- **A headless library underneath** (Radix, React Aria, Base UI): well tested, and most of the work. But newer browsers
  than ours, their markup under our plain-HTML docs, and a second set of concepts for whoever changes a component.
