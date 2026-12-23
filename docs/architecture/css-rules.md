# CSS rules

How the stylesheet is written, so that it's easy to override, works in browsers from 2021, and mirrors itself
in a right-to-left page. Most of these rules are checked by a test or by the build, so they hold without anyone
remembering them.

## Two files per element

| File                       | Holds                                                     | May not contain                     |
| -------------------------- | --------------------------------------------------------- | ----------------------------------- |
| `{element}-normalize.scss` | how it works: resets, layout, states, direction           | color, type, radius, shadow, motion |
| `{element}.scss`           | how it looks                                              | layout that breaks without it       |
| `_{element}.tokens.scss`   | its [component tokens](./tokens-and-tones.md#three-tiers) | anything else                       |

The first file alone is a headless library: `styles/normalize.css` has everyone's structure and no look, for a
team with a design of its own. A test fails when a color slips into it.

It also makes a redesign safe: how a part works isn't in the file that changes
([decision 0007](./decisions/0007-two-css-layers.md)).

## No specificity

| What                               | Selector       | Specificity | Loses to                            |
| ---------------------------------- | -------------- | ----------- | ----------------------------------- |
| reset, tokens, components          | `:where(…)`    | 0           | everything below, and any app class |
| utilities and tones                | `.class`       | 0,1,0       | an app class loaded after them      |
| states that must win, e.g. invalid | `.class[attr]` | 0,2,0       | a more specific app selector        |

So `.my-button { border-radius: 0 }` works, in any load order, without `!important`. Cascade layers would say
the same with less effort, but they drop whole stylesheets in a browser that doesn't know them
([decision 0004](./decisions/0004-no-specificity.md)).

Two classes on one element never write the same property. They pass a value on instead: `.ms-control` sets
`--ms-surface-radius`, and `.ms-surface` draws the corner.

Two consequences to know:

- An app's `button { padding: 0 }` also beats a component. Global element styles belong in the reset, before our
  stylesheet.
- The order **inside** our stylesheet matters, since nothing else decides between two rules of ours.
  `styles/index.scss` lists the elements in that order, with a note where it isn't alphabetical.

## State is in the attributes

A rule reads what assistive technology reads: `[aria-invalid='true']`, `[aria-expanded]`, `:checked`, `:disabled`.
There is no `.is-active` that someone can forget to keep in step. `data-state` is for what ARIA has no word for,
e.g. a popup that is closing.

A form field goes further: the native input stays in the page and is what the person uses. What looks like the
field is an element after it, drawn from the input's own states. So a file upload, a one-time code or a combobox
is focusable, submitted, reset and validated by the browser.

## Direction

- Only logical properties: `margin-inline-start`, `inset-inline-end`, `text-align: start`.
- No `left`, `right`, `translateX`, `[dir]`. A test fails on them. A symmetric shape that needs a physical side is
  marked `rtl-safe:` on the line above.
- The direction comes from the nearest `dir`, so **one section** can be right-to-left in a page that isn't.
- Code and one-time codes stay left-to-right inside it.

## Browsers

Chrome 88, Firefox 78, Safari 14.1: the first versions with `gap` in flexbox
([decision 0006](./decisions/0006-browsers-from-2021.md)). `pnpm build` fails when the output has something newer.

| Not used                           | Instead                                             |
| ---------------------------------- | --------------------------------------------------- |
| `@layer`                           | `:where()`                                          |
| `color-mix()`, `oklch()`           | colors computed by the build, or by `createTheme()` |
| `:has()`                           | an element after the input that draws its state     |
| `border-start-start-radius`        | the element around it rounds and clips              |
| `@container`                       | `flex-wrap`, `minmax()`; breakpoints                |
| native nesting, `(width >= 48rem)` | Sass, `min-width`                                   |
| `<dialog>`, the Popover API        | our own overlay: focus trap, scroll lock, stacking  |

Something newer may be used when an old browser only misses a detail: `text-wrap: balance`. A newer
pseudo-class (`:user-invalid`) sits in a rule of its own, because an unknown one drops the whole selector list.

## Colors resolve where they are declared

A token that points at a scheme's color is declared on `:where(:root, [data-theme])`, never on `:root` alone. On
`:root` it would be computed once, and stay light inside a dark section
([why](./theming.md#where-an-override-doesnt-reach)). A test fails when one is missing.

## Motion

Durations are tokens, and all of them are 0 under `prefers-reduced-motion`. So a component that uses them needs no
media query, and one that writes `200ms` is wrong.

## Size

Everyone downloads all of it, so it's a budget. `pnpm build` writes `index.min.css`; compare it before and after an
element. What keeps it small:

- An option of a responsive prop with many values is one CSS variable, not a class per value and breakpoint.
- Elements share: a combobox's list is a menu, a number field is an input group, a legend is a field's label.
- A block has composition only.
