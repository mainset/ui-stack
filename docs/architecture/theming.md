# Theming

There is no theme object. A theme is a set of values for the [tokens](./tokens-and-tones.md), and it
applies wherever CSS says it applies. How to do each of these is in
[Theming with CSS](../../packages/ui-core/docs/css-overrides.md) and
[Theming in React](../../packages/react/docs/theming.md); this page is the model behind them.

## From the whole page to one element

| You want to change…                        | With                                                   | Reaches                   |
| ------------------------------------------ | ------------------------------------------------------ | ------------------------- |
| light or dark                              | `data-theme="light \| dark \| system"` on `<html>`     | the page                  |
| one part of the page to the other scheme   | `data-theme="dark"` on that part                       | it and everything inside  |
| the brand                                  | `createTheme()`, at build time, on the server or live  | the page                  |
| the corners, the fonts, a size, everywhere | `:root { --ms-… }`                                     | the page                  |
| the color of a section                     | a tone: `ms-tone-*`, `srfTheme`                        | it and everything inside  |
| one component, everywhere                  | its token on `:root`: `--ms-table-cell-padding-inline` | every one of them         |
| one component, here                        | its token on that element or around it                 | that one                  |
| anything else                              | a class of your own                                    | that one; no `!important` |

Use the first row that does the job. The further down, the more there is to maintain.

## Color schemes

- Light and dark swap **tier 2 only**. A component has no dark-mode CSS. If one seems to need it, a role is
  missing or it reads the wrong one.
- `system` follows the operating system in CSS alone, with no script.
- Schemes nest. A dark footer on a light page is an attribute, and everything in it is right: shadows, focus
  rings, form fields.

`useColorScheme()` keeps a visitor's choice and applies it before the first paint
([how](../../packages/react/docs/theming.md#a-scheme-switcher-usecolorscheme)).

## Why an override always wins

Every rule of a component is inside `:where()`, which has a specificity of 0. Any selector of an app is
stronger, in any load order ([CSS rules](./css-rules.md#no-specificity)).

## Where an override doesn't reach

Custom properties are resolved **where they are declared**, not where they are used. This is the one part of
the model that surprises people:

```css
/* ✗ the card inherits its tone: `--ms-tone-solid` was already computed on an ancestor */
.my-card {
  --ms-color-primary-solid: teal;
}

/* ✓ the element that has the tone class computes it */
.my-card.ms-tone-primary {
  --ms-color-primary-solid: teal;
}
```

So the tokens that point at a scheme's color are declared on `:root` **and** on every `[data-theme]`, where
they are computed again. A test checks it. The full table:
[where an override applies](../../packages/ui-core/docs/css-overrides.md#where-an-override-applies).

## Derived colors

Overriding `--ms-color-primary-solid` by hand leaves its hover and soft colors as they were: they were
computed at build time, since the browsers we support have no `color-mix()`. Change a brand through
`createTheme()`, which computes all seven roles, with their contrast.

## What needs a build

Two things are compiled into the stylesheet: the breakpoints (a media query can't read a custom property)
and the names of the tones (each is a set of classes).
[`buildStylesheet()`](../../packages/ui-core/docs/custom-builds.md) compiles it with yours. Everything else
can change while the page is open: [live theming](./live-theming.md).
