# 0005. A button without a variant is neutral

|            |                |
| ---------- | -------------- |
| **Date**   | 2026-12        |
| **Status** | accepted (0.5) |

## Context

A `<Button>` without a variant had no fill, no edge and no hover. It looked broken, and in our own console 118 of 198
buttons were written that way. The examples used `solid`, so screens filled up with violet.

## Decision

No variant means a light fill, a hairline and dark text. `solid` is a decision: this is the main action. A tone on a
plain button colors its text only, so "Delete" is red without shouting.

## Consequences

- The shortest code gives the button that is right most of the time.
- One filled button per screen stands out, as it should.
- It's a visible change to every app: buttons that looked like text now look like buttons. `srfVariant="ghost"` is the old
  look, on purpose.

## Also considered

- **`solid` by default**, as in many libraries: every forgotten prop is another main action.
- **A `neutral` variant**: one more word for what should happen by itself.
