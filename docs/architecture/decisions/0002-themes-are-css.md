# 0002. A theme is a set of CSS custom properties

|            |            |
| ---------- | ---------- |
| **Date**   | 2026-11-15 |
| **Status** | accepted   |

## Context

Products need light and dark, their own brand, a dark footer on a light page, and a visitor who changes a color
while the page is open.

## Decision

Every visual value is a custom property, in three tiers: palette, meaning, component
([tokens and tones](../tokens-and-tones.md)). A theme changes values. Components read a role and never a color.

## Consequences

- A theme applies to a page, a section or one element, by where it's written.
- Changing it repaints the page and renders nothing.
- It works the same in every framework, and before any script has run.
- TypeScript can't check a value written in CSS. The generated token reference helps.
- Custom properties are computed where they're declared, which surprises people
  ([where an override doesn't reach](../theming.md#where-an-override-doesnt-reach)).

## Also considered

- **A theme object in a React context**: typed, but each change renders the app, sections need nested providers, and
  plain HTML gets nothing.
- **A class per theme** (`.theme-teal`): fine for three themes known in advance, not for a color a person picks.
