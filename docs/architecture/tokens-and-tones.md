# Tokens and tones

Everything you can see is a CSS custom property. This page is how they depend on each other, and why
there are three levels of them.

## Three tiers

```
1  palette      --ms-palette-violet-600            a color, no meaning
                      │
2  meaning      --ms-color-bg-raised               a role, one value per color scheme
                --ms-color-primary-solid           a role of a tone
                      │
   the current  --ms-tone-solid                    whichever tone applies here; inherited
   tone               │
3  component    --ms-button-background             one component's own knob
                      │
                .ms-button { background-color: … }
```

| Tier      | Named after              | Who reads it        | Who changes it                        |
| --------- | ------------------------ | ------------------- | ------------------------------------- |
| palette   | the color                | only tier 2         | us; a runtime theme (its grays)       |
| meaning   | what it's for            | components, app CSS | a brand, a color scheme               |
| component | the component and a part | that component      | an app that wants one thing different |

**The rule that makes the rest work:** a component never reads the palette, and never names a tone. It
reads a role. So it doesn't know whether it's violet or teal, light or dark, and none of these is a case
in its CSS.

Values: [global tokens](../../packages/ui-core/docs/tokens.md),
[component tokens](../../packages/ui-core/docs/component-tokens.md) (generated).

## Not every component property is a token

A component token is a promise: rename it and you break an app. So we add one when

- an app has a real reason to change it alone (a dialog's width, a table's cell padding), or
- several rules read the same value.

There is no `--ms-button-bg-hover-error`. A tone already does that, and does it for every component at once.

## The palette is generated

A designer picks a hue and one anchor color. The other steps are computed in OKLCH, a color space where
equal numbers look equally light ([the generator](../../packages/ui-core/docs/maintaining-tokens.md#the-palette-generator)):

- Step 500 has the same lightness in every hue, so an error, a success and the brand weigh the same side
  by side, and white text reads on all of them. Amber is the exception: at that lightness it's brown.
- The grays carry a trace of the brand's hue. A pure gray next to a violet looks slightly green.
- A step is lighter or darker because a surface needs it, not to fill a scale from 50 to 950.

The output is plain `rgb()`: browsers from 2021 don't know `oklch()`.

## Tones: which color

A tone is a set of seven roles:

| Role           | For                                | Contrast we guarantee        |
| -------------- | ---------------------------------- | ---------------------------- |
| `solid`        | a filled background                | text on it: 4.5:1            |
| `solid-hover`  | the same, hovered                  | text on it: 4.5:1            |
| `on-solid`     | text and icons on `solid`          | —                            |
| `subtle`       | a tinted background                | `text` on it: 4.5:1          |
| `subtle-hover` | the same, hovered                  | —                            |
| `text`         | colored text on the page or a card | 4.5:1 on every background    |
| `accent`       | borders, icons, large text         | 3:1 on the page and on cards |

Only `solid` and `on-solid` are chosen by hand. The rest is
[derived](../../packages/ui-core/docs/maintaining-tokens.md#change-the-derivation), by one function that
both the build and the browser call.

The tones: `primary`, `secondary`, `tertiary` (brand), `error`, `info`, `success`, `warning` (status),
`base`, `muted`, `inverse`, `transparent` (neutral).

**A tone is inherited.** `.ms-tone-error` on a panel makes the buttons, links and icons inside it red,
without a prop on any of them.

## Variants: how a tone is painted

| Variant    | Looks like                        | Use                                   |
| ---------- | --------------------------------- | ------------------------------------- |
| _(none)_   | neutral: a light fill, a hairline | everything that isn't the main action |
| `solid`    | filled with the tone              | the one main action                   |
| `soft`     | a tinted fill                     | a status, a quiet highlight           |
| `outlined` | a colored edge                    | a choice                              |
| `ghost`    | text only, a fill on hover        | actions in a dense place              |

Tone and variant are independent: 11 × 4 combinations, 11 + 4 rules. A new tone works in every
component on the day it's added.

No variant used to mean no look at all. Since 0.5 it means neutral, because that's what most buttons should
be ([decision 0005](./decisions/0005-neutral-by-default.md)).

## Backgrounds are elevation

Four, and a component names the one it stands on:

| Token        | Is                                      | Light          | Dark            |
| ------------ | --------------------------------------- | -------------- | --------------- |
| `bg-sunken`  | below the page: a well, a band          | a shade darker | the darkest     |
| `bg-default` | the page                                | off-white      | near-black      |
| `bg-raised`  | above it: cards, inputs, menus, dialogs | white          | a shade lighter |
| `bg-fill`    | a quiet fill on any of them: hover      | a light gray   | lighter still   |

**Higher is lighter, in both schemes.** In the dark a shadow can't be seen, so lightness is what shows
that a dialog is above a card.

## Where the values live

TypeScript files in `packages/ui-core/src/tokens` are the source. `pnpm codegen` writes the Sass, the
Sass writes the custom properties and the classes, and the same files give the types. An option that
exists in TypeScript and not in CSS fails the build
([decision 0003](./decisions/0003-typescript-is-the-source.md)).
