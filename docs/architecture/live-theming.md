# Live theming

Anyone can change how the product looks while it's open, and nothing is rebuilt or reloaded:

- **a tenant** has a brand color in your database,
- **a visitor** picks a color, or a ready theme, in their settings,
- **you** drag a color picker and watch the whole page follow.

One color is enough. The rest is computed, with its contrast. The API is in
[ui-core](../../packages/ui-core/docs/live-theming.md) and
[react](../../packages/react/docs/theming.md#4-live-theming); a working page is
[the console's settings](../../apps/templates/src/console/AppearanceSection.tsx).

## How it works

```
{ tones: { primary: '#0f766e' } }
        │
        │  createTheme()          the same function the build uses
        ▼
  7 roles × light and dark · the grays · the focus ring
        │
        │  CSS text
        ▼
<style id="ms-theme">             the page repaints; React renders nothing
```

1. **It's CSS, not React state.** A new theme is new text in one `<style>` element. No component
   re-renders, so a color picker can call it on every move of the pointer.
2. **The browser and the build share the code.** Give `createTheme()` the built-in colors and it returns
   the shipped values, exactly. A theme made at runtime isn't a second, slightly different look.
3. **It wins without a fight.** Its selectors are stronger than the built-in ones, which have no specificity.

## What is computed, and why

| From the one color   | How                                                                                          |
| -------------------- | -------------------------------------------------------------------------------------------- |
| the text on it       | white or near-black, whichever has more contrast. A bright yellow gets dark text             |
| hover and soft fills | mixed with black, white or the page, by the amounts the built-in tones use                   |
| `text` and `accent`  | the color itself where it has the contrast (4.5:1, 3:1); else lighter or darker, just enough |
| the grays            | the built-in ones, with a trace of the new hue instead of violet                             |
| the focus ring       | follows the brand                                                                            |

So a person can pick a color that is hard to read as text, and still can't make a page that is hard to read.

The colors of `error`, `success`, `warning` and `info` don't follow the brand. Red has to keep meaning what
it means.

## Presets

A color picker is a lot to ask of a person. `THEME__PRESETS` has six themes that are known to work, checked
in both schemes by the same contrast test as the built-in one: `violet`, `ink`, `blue`, `teal`, `orange`,
`rose`. A preset is an ordinary argument of `createTheme()`: use it as it is, or start from it.

## Keeping a visitor's choice

| Where          | When                                         | First paint                       |
| -------------- | -------------------------------------------- | --------------------------------- |
| `localStorage` | a public site, a choice of this browser      | an inline script in the `<head>`  |
| your database  | it should follow the person to other devices | rendered on the server, no script |

**No flash.** `localStorage` can't be read on the server, so the page would first show the built-in colors.
Two things prevent it: what is saved includes the finished CSS, and `savedThemeScript()` returns a one-line
script for the `<head>` that writes it before the body is painted. It doesn't load `createTheme()`.

**In React** it's one prop, `themeStorageKey`, on the provider. A visitor's choice then wins over the `theme`
prop, because they chose it, and it follows them to their other open tabs. Setting it to `undefined` goes back
to the prop.

**After an upgrade** the saved CSS shows until the page's script runs, and then the theme is computed again by the
new version. A saved theme that `createTheme()` no longer accepts is ignored, never an error.

## Safety

A theme may come from a person, so it is input:

- Colors are parsed and written again as numbers. A value of a token can't contain `; { } < >`. An unknown
  tone or name throws. There is no way out of the `<style>` element.
- Under a strict Content Security Policy the `<style>` needs the page's nonce: `themeNonce` on the provider,
  `nonce` in `applyTheme()`. The inline script passes its own nonce on.
- A **tenant's** theme reaches other people. Validate it when it's saved, by calling `createTheme()` on the
  server, not only when it's shown.

## What can't change live

| What                      | Why                            | Instead                                                             |
| ------------------------- | ------------------------------ | ------------------------------------------------------------------- |
| breakpoints               | compiled into media queries    | [`buildStylesheet()`](../../packages/ui-core/docs/custom-builds.md) |
| a new tone, e.g. `brand2` | a tone's classes are generated | the same                                                            |
| the font files            | they have to be loaded first   | load them, then set `--ms-font-family-*`                            |
| two themes on one page    | one `<style>` per document     | `data-theme`, a tone, or tokens on a section                        |

## Size

`@mainset/ui-core/theme` is about 5 KB compressed and is only in a bundle that imports it. The
`MainSetProvider` does, for its `theme` prop.
