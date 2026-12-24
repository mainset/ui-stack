# 0016. Controls are as tall as their content, 36px by default

|            |                                         |
| ---------- | --------------------------------------- |
| **Date**   | 2026-11-30, sizes changed 2026-12 (0.5) |
| **Status** | accepted                                |

## Context

A fixed height cuts a label that wraps or a larger font. And 40px, our default, is large for a console, where people
see fifty controls at once.

## Decision

A control's height is its line height plus padding. The defaults give 24, 28, 36, 44 and 52px. Where the main
pointer is a finger, the two everyday sizes grow to 32 and 40px.

## Consequences

- Long labels and translations fit.
- A screen shows more, without a separate dense mode.
- To change a size, change its padding: `--ms-control-padding-block-base`. `--ms-control-height-*` is only calculated, for
  things that have to match.

## Also considered

- **`height: 36px`**: simpler, until the first German label.
- **40px everywhere**: comfortable for a finger, slack for a mouse.
