# Visual language

What makes a screen look like mainset, and like someone made it with care. The rules come from comparing how
Cloudflare, Stripe, Linear, Vercel and Tailwind's own components are drawn, and from judging every change on
[whole screens](../../apps/templates), in light and dark.

**In one sentence:** quiet surfaces, exact edges, one accent, and real content.

## Color

| Rule                                                    | Number                                               |
| ------------------------------------------------------- | ---------------------------------------------------- |
| One accent, for four things                             | the main action, links, selection, focus             |
| One filled button per view                              | the rest are plain                                   |
| Everything else is gray, with a trace of the brand      | hue 297.5°, OKLCH chroma ≤ 0.016                     |
| The brand is one color, on a light page and in the dark | `#8f29ff`: 5.3:1 on white, 3:1 on a dark card        |
| Cards are white on a soft gray page                     | `#f7f6fa`: 2.5 points of lightness below white       |
| Higher is lighter, in both schemes                      | in the dark, 4 to 5 points of lightness per level    |
| A dark page is a dark gray, not a black                 | `#19171f`: OKLCH lightness 0.21, a card at 0.247     |
| Status colors weigh the same as the brand               | one lightness for red, green, blue; amber is lighter |

**Contrast is a test, not a goal:** text 4.5:1 on every surface it can sit on, edges of fields, icons and focus
rings 3:1, in both schemes and in every preset. `pnpm contrast:report` lists all of them.

## Edges and depth

- **A hairline does the work, a shadow helps.** Every raised surface has a 1px border. Without the shadow it would
  still be clear where the card ends.
- **Three grays of line**: `subtle` between rows and around cards, `default` around a button, `strong` around a
  field. A field's edge is the only thing that shows it's a field, so it's the darkest.
- **Shadows are faint and layered**: 6% per layer on a light page, always a 1px contact shadow first, and wider
  ones only on what floats. They fall down, never around. (In the dark they are 50%, or nobody would see them.)

| On                         | Layers                       |
| -------------------------- | ---------------------------- |
| a plain button             | contact                      |
| a menu, a popover, a toast | contact, near, wide (24px)   |
| a dialog                   | contact, near, widest (48px) |

## Shape

The radius follows the size of the thing, and an outer corner is rounder than the one inside it:

| Radius | On                                  |
| ------ | ----------------------------------- |
| 4px    | checkboxes, inline code, keys       |
| 6px    | badges, tags, tooltips              |
| 8px    | buttons, fields, menu items, alerts |
| 12px   | cards, menus, tables, toasts        |
| 16px   | dialogs                             |
| full   | avatars, switches; nothing else     |

## Size and space

| Control | Height | Touch | For                       |
| ------- | ------ | ----- | ------------------------- |
| `xs`    | 24px   | 24px  | inside another control    |
| `sm`    | 28px   | 32px  | tables, toolbars          |
| `base`  | 36px   | 40px  | everything                |
| `lg`    | 44px   | 44px  | a sign-in, a landing page |
| `xl`    | 52px   | 52px  | one button in a hero      |

- Heights come from padding and line height, never from `height`. A label that wraps makes the button taller
  instead of leaving it.
- Everything is on a 4px grid.
- **Things that belong together are closer than things that don't.** 4–8px inside a group, 16–24px between groups,
  48px and more between sections. When a screen looks messy, it's usually this.

## Type

- **Onest** for text, **JetBrains Mono** for code, ids and keys.
- An app is set in 14px. 12px is for captions and table headers. 16px and up is for reading.
- **Three sizes and two weights** are enough for a screen: a 24px title, 14px text, 12px captions; medium for
  labels and titles, normal for the rest.
- Letter spacing is 0 up to 16px and gets tighter as the text grows. Small text is never spaced out or set in
  capitals. One exception, `txtVariant="overline"`: a label of a word or two above a heading, once per page.
- Muted is a color, not an opacity. An opacity looks different on every background.
- Numbers in a column line up: `tabular-nums`, aligned to the end.

## Motion

- Hover answers in 120ms, and so do menus and tooltips. A dialog opens in 200ms and leaves in 120ms: arriving can
  take a moment, leaving can't.
- A pressed button shrinks by 2%. Nothing bounces, glows or slides in on scroll by default.
- What changes size keeps its place: a pending button shows its spinner where the label was.
- With reduced motion, every duration is 0.

## Do and don't

| Do                                             | Don't                                                |
| ---------------------------------------------- | ---------------------------------------------------- |
| one filled button, the rest plain              | three violet buttons in a row                        |
| red text on a plain button to delete           | a filled red button before the last confirmation     |
| a heading and one sentence                     | an icon in a tinted square above every heading       |
| a real name, a real amount, a long German word | "Lorem ipsum", "John Doe", "$1,234"                  |
| a table                                        | a grid of identical cards with one number each       |
| an empty state that says what to do            | "No data"                                            |
| a gradient only where it's the picture         | a gradient as a background, a border or a text color |
| "Delete the project"                           | "Are you sure?" and "OK"                             |
| lines and space to divide                      | a card inside a card                                 |

The right column is what a generated interface looks like. None of it is wrong once; together it says that
nobody decided anything.

## Checking a change

1. `pnpm --filter @mainset/templates build`, then `screenshots`, before and after.
2. Look at the console and the landing page first, and at the gallery second.
3. In the dark, at 390px, with the longest text, and in an RTL section.
4. Squint. The one thing you still see should be the main action.
