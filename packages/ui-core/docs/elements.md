# Elements and recipes

Every element is a set of `ms-*` classes. Write them by hand (plain HTML, server templates, any
framework) or get them from a recipe. React components render the same classes, see
[`@mainset/react` components](../../react/docs/components.md).

All element rules have 0 specificity (`:where()`), or `(0,0,1)` where a tag is part of the
selector (`h2:where(.ms-heading)`). So utility classes and your own CSS always win, in any load
order. Customize through the [tokens](./component-tokens.md), not by copying rules.

Whole page skeletons (`ms-block-layout`) are [blocks](./blocks.md), a level above elements.

## Two layers per component

Each component's CSS comes in two files, applied together:

| Layer                      | Holds                                                                                     | Changes when…       |
| -------------------------- | ----------------------------------------------------------------------------------------- | ------------------- |
| `{element}-normalize.scss` | resets (`appearance`, margins), box model, layout mechanics, states' mechanics, direction | never, written once |
| `{element}.scss` (theme)   | the mainset look: colors, borders, radius, typography, shadows, opacity, motion           | the design changes  |

- A test keeps normalize layers free of colors, typography, radius, shadows and motion.
- Some elements have one layer only: mechanics only (`container`, `list`, `overlay`) or
  look only (`surface`). Utilities (spacing, flex, grid,
  text, background, border, section) are a single file: they only apply token values.
- Component tokens (`_{element}.tokens.scss`) load with the normalize layer: both layers read
  them, and you override them like any token.

Bundles for use without a bundler:

| File                       | Contents                                                        |
| -------------------------- | --------------------------------------------------------------- |
| `styles/index.min.css`     | tokens, base, utilities, every component: normalize + theme     |
| `styles/normalize.min.css` | tokens, base, utilities, every component's normalize layer only |

`normalize.css` is the headless option: mainset's structure, behaviour and direction handling
under a completely different visual language, written as your own theme layer. Components then
work but look like the browser's defaults until you style them.

## Direction (LTR / RTL)

Layout never assumes a direction: only logical properties (`margin-inline-start`,
`inset-inline-end`, `inline-size`, `text-align: start`) and flex / grid alignment
(`start` / `end`). No `[dir]` selectors, no physical sides. So the direction comes from the
nearest `dir` attribute: a whole page, or just one section:

```html
<html dir="ltr">
  …
  <section dir="rtl" lang="ar">…</section>
  <!-- inputs, selects, switches, labels… mirror inside it -->
</html>
```

A test fails on physical properties in any stylesheet. A symmetric glyph that needs physical
sides (the select chevron) is marked `rtl-safe:` on the line above. Your own CSS on top should
follow the same rule.

Props with a prefix (`spc*`, `flx*`, `lay*`, `grd*`, `ctn*`, `txt*`, `lnk*`, `ctl*`, `spn*`,
`btn*`, `ovr*`, `dlg*`, `tbs*`, `scr*`) map
to modifier classes: `ctlSize: 'lg'` → `ms-control--size-lg`. Props marked _responsive_ also take
a per-breakpoint object, see [Responsive props](../README.md#responsive-props).

## Layout

### Box

Spacing, background and border utilities, no styles of its own.

```ts
boxStyleProps({
  bgColor: 'fill',
  spcType: 'p',
  spcScale: 'block',
  spcSize: { base: 'sm', md: 'lg' },
});
// → { className: 'ms-background ms-background--color-fill ms-border ms-spacing--p-block-sm ms-spacing--p@md',
//     style: { '--ms-spacing-p-at-md': 'var(--ms-spacing-scale-block-lg)' } }
```

Spacing props (`spcType`, `spcScale`, `spcSize`, `spcSizes`) are the same everywhere: an
element gets either padding or margin. For space between children, use the parent's gap.

### Stack, HStack, Cluster

Flex presets with a gap. Every Flex / Layout / Spacing prop overrides the preset.

| Preset    | Defaults                            | For                         |
| --------- | ----------------------------------- | --------------------------- |
| `stack`   | column, gap `base`                  | vertical lists, form layout |
| `hstack`  | row, centered, gap `base`           | toolbars, icon + text       |
| `cluster` | row, wrapping, centered, gap `base` | tags, chips, action buttons |

```ts
stackStyleProps({
  flxDirection: { base: 'column', md: 'row' },
  layGapSize: 'lg',
});
stackStyleProps({ layGapSize: 'sm' }, 'cluster');
```

Props: `flxDirection`, `flxWrap`, `flxDisplay` (responsive), `layJustify`, `layAlign`
(responsive), `layGapSize` (responsive), spacing.

`flxDisplay` (and `grdDisplay` on a grid) also takes `none`: shown from a breakpoint up with
`{ base: 'none', lg: 'flex' }`, hidden from it with `{ base: 'flex', md: 'none' }`. One prop holds
both states, so they never compete in the cascade.

### Container

Centered content up to a container width, with side gutters.

```html
<div class="ms-container ms-container--size-lg">…</div>
```

| Prop / class                                   | Values                                        |
| ---------------------------------------------- | --------------------------------------------- |
| `ctnSize` / `ms-container--size-{size}`        | `xs` `sm` `base` `lg` `xl` (default) · `full` |
| `ctnIsGutterless` / `ms-container--gutterless` | no side padding                               |

Customize: `--ms-container-{size}` (widths), `--ms-container-gutter`.

### Grid

Auto-fit columns by default; equal columns with `grdColumns`.

```html
<div
  class="ms-grid ms-grid--display-grid ms-grid--columns-1 ms-grid--columns@md ms-layout ms-layout--gap-size-base"
  style="--ms-grid-columns-at-md: repeat(3, minmax(0, 1fr))"
>
  <div class="ms-grid__item ms-grid__item--col-span-2">…</div>
  <div class="ms-grid__item ms-grid__item--full-row">…</div>
</div>
```

| Prop                           | Values                                    |
| ------------------------------ | ----------------------------------------- |
| `grdColumns` (responsive)      | 1–12                                      |
| `grdAutoFlow` (responsive)     | `row` `column` `row-dense` `column-dense` |
| item `grdColSpan` (responsive) | 1–12                                      |
| item `grdIsFullRow`            | spans the whole row                       |

### Scroll area

A box that scrolls what doesn't fit in it, instead of the page: a column of an app, a long list in a
panel.

```html
<div
  class="ms-scroll-area ms-scroll-area--axis-block ms-scroll-area--scrollbar-hover"
  style="max-block-size: 20rem"
>
  …
</div>
```

| Prop / class                                      | Values                                                                                                 |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `scrAxis` (responsive) / `ms-scroll-area--axis-*` | `block` (default) · `inline` · `both` · `none`: the page scrolls instead                               |
| `scrScrollbar` / `ms-scroll-area--scrollbar-*`    | `auto` (default) · `hover`: a thin bar whose thumb shows while the pointer or the focus is in the area |

It scrolls only when something limits it: a `max-block-size`, or a flex or grid parent with a height. In a
layout where the columns scroll and the page doesn't, every box between that parent and the area needs
`min-block-size: 0`, or it grows with its content and nothing scrolls.

- Along one axis, what is wider (or taller) than the area is cut off: `both` where that can happen.
- At its end the page goes on scrolling, as everywhere on the web. Sideways it doesn't, so a swipe never
  leaves the page.
- `hover` keeps the bar's room, so nothing moves. Older browsers and touch screens show their own bar.

Customize: `--ms-scroll-area-thumb-color`.

### Card

A panel on the page, ready as is: surface background, a subtle hairline, a radius rounder than
the controls inside it (12px around 8px) and component padding. Combine it with `ms-surface` to
use tones, hover and the background / border utilities on it.

```html
<div class="ms-card ms-surface">…</div>

<!-- flush: a table, an accordion or rows reach the edges, clipped to the corners -->
<div class="ms-card ms-card--flush ms-surface">
  <table class="ms-table">
    …
  </table>
</div>

<!-- its parts: a padded body over a strip with the buttons of a form -->
<div class="ms-card ms-card--flush ms-surface">
  <div class="ms-card__body">…</div>
  <div class="ms-card__footer">…</div>
</div>

<!-- toned: a surface variant paints the card instead of the neutral look -->
<div class="ms-card ms-surface ms-surface--variant-soft ms-tone-success">…</div>

<!-- interactive: the hairline turns to the tone on hover -->
<div class="ms-card ms-surface ms-surface--hover-border">…</div>
```

| Prop         | Values                                                                                                                                    |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `crdIsFlush` | no padding, content clipped to the rounded corners; an accordion inside keeps its text at the card's padding, its last row's line dropped |

Customize: `--ms-card-padding`, `--ms-card-radius`, `--ms-card-border-width`,
`--ms-card-background`, `--ms-card-border-color`, `--ms-card-footer-*` (see [tokens](./component-tokens.md#card)).

### List item with an icon

A row with a leading icon (a check mark, a feature icon) that stays on the first line while the
text wraps beside it. The icon takes the tone's text color.

```html
<ul
  class="ms-flex ms-flex--display-flex ms-flex--flex-direction-column ms-layout ms-layout--gap-size-sm"
>
  <li class="ms-list__item">
    <span class="ms-list__item-icon"><svg aria-hidden="true">…</svg></span>
    <span>Works offline</span>
  </li>
</ul>
```

Customize: `--ms-list-item-gap`, `--ms-list-item-icon-size` (1em), `--ms-list-item-icon-line`
(the first line's height, `1.5em`: match it to the text's line height).

### Bulleted and numbered list

`lstStyle` `unordered` (bullets) or `ordered` (numbers): the items stacked, the markers in the
tone's text color, the text in its own.

```html
<ul class="ms-list ms-list--list-style-unordered">
  <li>Nothing leaves the device</li>
  <li>No account needed</li>
</ul>
```

Customize: `--ms-list-indent` (room for the markers), `--ms-list-gap` (between items).

### Aspect ratio

A box of a fixed ratio whose single media child fills it, so the page doesn't shift while the
image loads. It uses the padding technique (`aspect-ratio` needs Safari 15 / Firefox 89).

```html
<div
  class="ms-aspect-ratio ms-aspect-ratio--ratio-16-10 ms-aspect-ratio--fit-cover"
>
  <img src="shot.webp" alt="The search results" />
</div>
```

| Prop       | Values                                               |
| ---------- | ---------------------------------------------------- |
| `aspRatio` | `1-1` `4-3` `3-2` `16-10` `16-9` (default) `21-9`    |
| `aspFit`   | `cover` (default, cropped) · `contain` (letterboxed) |

## Typography

### Heading

```html
<h1 class="ms-heading">Page title</h1>
<h2 class="ms-heading ms-text ms-text--size-lg">A smaller h2</h2>
```

The tag sets the level and its default size (h1 24px, h2 20, h3 16, h4 and h5 14, h6 12);
`txtSize` changes the looks only. A landing page's title takes a `display` size.

### Text

The `txt*` utilities on any text element:

| Prop                                                                                                                           | Values                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `txtSize` (responsive)                                                                                                         | `xxs`–`xxl`; fluid `display-sm` (30→36px) · `display-base` (36→60px) · `display-lg` (48→72px)                          |
| `txtWeight`                                                                                                                    | `normal` `medium` `semibold` `bold` · `lighter` `bolder`                                                               |
| `txtLeading`                                                                                                                   | `tight` · `relaxed`: overrides the line height the size brings                                                         |
| `txtWrap`                                                                                                                      | `balance` (headings) · `pretty` (paragraphs) · `nowrap`                                                                |
| `txtVariant`                                                                                                                   | `overline` (the label above a heading: mono, uppercase, tracked) · `lead` (intro text) · `data` (mono, tabular digits) |
| `txtColor`                                                                                                                     | any tone, or `subtle`: the faintest text that still passes WCAG AA                                                     |
| `txtColorHover`, `txtAlign`, `txtFamily`, `txtTransform`, `txtIsTruncated`, `txtIsReadableWidth` (at most ~70 characters wide) | as their names say                                                                                                     |

Display sizes grow with the viewport between a floor and a ceiling (`clamp()` with a `rem` part,
so they still zoom), so a headline needs no size per breakpoint. `balance` / `pretty` are
ignored by older browsers, which wrap as usual. A variant is a preset: `txtSize`, `txtWeight`…
on the same element still win.

```html
<p class="ms-text ms-text--variant-overline ms-text--color-primary">Products</p>
<h2 class="ms-heading ms-text ms-text--size-display-sm ms-text--wrap-balance">
  Find any document
</h2>
<p
  class="ms-text ms-text--variant-lead ms-text--color-muted ms-text--wrap-pretty"
>
  …
</p>
```

### Link

```html
<a class="ms-link ms-link--underline-always" href="/pricing">Pricing</a>
```

The current tone's text color (`--ms-tone-text`), `--ms-tone-solid-hover` on hover.
`lnkUnderline`: `always` (default; links inside running text need it, WCAG 1.4.1), `hover`,
`none`. `aria-disabled="true"` disables it. Re-color with a tone (`ms-tone-error`) or `txtColor`.

**Stretched link** (`lnkIsStretched` / `ms-link--stretched`): the whole nearest `ms-link-area`
(a card) becomes the link's click target, and its focus ring goes around that area. There is
one real link inside, so a screen reader reads it once, by its own text. Other links in the
area need `position: relative` and a `z-index` to stay clickable. Round the ring with
`--ms-link-stretched-radius` (default `--ms-border-radius-lg`).

```html
<article class="ms-surface ms-surface--variant-outlined ms-link-area">
  <h3>
    <a
      class="ms-link ms-link--underline-none ms-link--stretched"
      href="/docninja"
      >DocNinja</a
    >
  </h3>
  <p>Offline document search.</p>
</article>
```

### Code and keys

```html
<p>
  Run <code class="ms-code">pnpm build</code>, or press
  <kbd class="ms-keyboard-key">⌘K</kbd>.
</p>
```

`ms-code`: a code span in running text, mono on a tinted chip, sized in `em` so it fits any
text size; broken over lines, it keeps its padding on each. `ms-keyboard-key`: a key or a shortcut, never
broken over lines; one element per key of a combination
(`<kbd class="ms-keyboard-key">Ctrl</kbd> + <kbd class="ms-keyboard-key">K</kbd>`). Tokens: `--ms-code-*`,
`--ms-keyboard-key-*`.

### Code block

```html
<div class="ms-code-block">
  <div class="ms-code-block__header">
    <span class="ms-code-block__title" id="config">kolvane.toml</span>
    <button class="… ms-button ms-button--icon" aria-label="Copy">…</button>
  </div>
  <pre
    class="ms-code-block__pre"
    dir="ltr"
    tabindex="0"
    role="region"
    aria-labelledby="config"
  ><code class="ms-code-block__code" translate="no">region = "fra"</code></pre>
</div>

<!-- no header: the copy button after the code, in a column of its own -->
<div class="ms-code-block">
  <pre
    class="ms-code-block__pre"
    dir="ltr"
  ><code class="ms-code-block__code" translate="no">kolvane deploy --prod</code></pre>
  <div class="ms-code-block__copy">
    <button class="… ms-button ms-button--icon" aria-label="Copy">…</button>
  </div>
</div>
```

Mono text on a sunken panel. Long lines scroll inside it; `ms-code-block--wrapped` wraps them. The copy
button never covers the code. Give the `pre` a `tabindex`, a `role` and a name where the code scrolls,
so a keyboard can scroll it (the React `CodeBlock` does it when needed). It has no colors for syntax:
put a highlighter's markup in the `code`. Tokens: `--ms-code-block-*`.

### Prose

```html
<article class="ms-prose">
  <h2>Install</h2>
  <p>Add the package, then <a href="/docs/usage">import the styles</a>.</p>
  <ul>
    <li>Plain HTML: <code>styles/index.css</code></li>
    <li>A bundler: <code>import '@mainset/ui-core/styles/index.css'</code></li>
  </ul>
</article>
```

Rich text whose markup has no classes (rendered markdown, a CMS): an even flow of blocks
(`--ms-prose-flow-space`), headings set apart from the section above, lists, quotes, rules,
images, and inline code, keyboard keys (`<kbd>`) and links in the `ms-code`, `ms-keyboard-key` and `ms-link` look. Only
class-less lists and links are styled, so a component inside (`ms-table`, `ms-pagination`, a
live example) keeps its own look. Its text blocks (paragraphs, lists, headings, quotes) stop at
`--ms-text-readable-width`, about 70 characters, the longest comfortable line for reading;
tables, code and images keep the full width.

## Actions

### Button

```html
<!-- plain: the everyday button -->
<button
  class="ms-background ms-border ms-surface ms-surface--hover-all ms-control ms-control--size-base ms-button"
>
  Cancel
</button>

<!-- the main action of the view -->
<button
  class="ms-background ms-border ms-surface ms-surface--hover-all ms-surface--variant-solid ms-control ms-control--size-base ms-button"
>
  Save changes
</button>
```

`buttonRecipe({ srfVariant, srfTheme, ctlSize })` returns these classes. Without a variant a button
is plain: a light fill, a hairline, dark text (`--ms-button-background`, `-border-color`,
`-shadow`); a tone of its own (`ms-tone-error`) colors its text. Give `solid` to one button per view,
the one most people came for, and leave the rest plain: that's what keeps the brand color meaning
something. A pressed button shrinks a little (`--ms-button-press-scale`).

A button whose action runs has `aria-busy="true"` (`btnIsPending`): a spinner takes the label's
place, which keeps its width, so nothing moves. It isn't `disabled`, which would drop the focus: give
it `aria-disabled="true"` and ignore its clicks.

### Icon button

`ms-button--icon` (`btnIsIcon`) makes a button a square of the control height, for an icon
alone: no fill and no edge until it's pointed at, in the color of the text around it. Give it an
`aria-label`.

```html
<button
  class="ms-background ms-border ms-surface ms-surface--hover-all ms-control ms-control--size-base ms-button ms-button--icon"
  aria-label="Close"
>
  <!-- CLOSE_ICON__SVG from @mainset/ui-core -->
</button>
```

### Button icons

An icon before or after the label goes in an `ms-button__icon` span, sized to the text
(`--ms-button-icon-size`: 16px in an everyday button); the button's gap spaces it.

```html
<a class="… ms-button ms-hover--group" href="/download">
  Download
  <span class="ms-button__icon"
    ><svg class="ms-hover--nudge-end" aria-hidden="true">…</svg></span
  >
</a>
```

### Button group

```html
<div class="ms-button-group" role="group" aria-label="Release">
  <button class="… ms-button">View logs</button>
  <button class="… ms-button">Roll back</button>
</div>
```

Buttons of one size that belong together, joined with a hairline between them. The group rounds the
corners and draws the frame, the buttons in it are square; the focus ring lies inside the focused
one, so nothing clips it. `--vertical` puts them one under the other. In a line too short for all of
them the labels wrap. Tokens: `--ms-button-group-radius` (8px; set 6px for `sm` buttons beside
others of that size), `--ms-button-group-line-color` and `-line-opacity` (the frame and the lines).

## Forms

Native elements, uncontrolled: they submit, reset and validate like plain HTML.

### Input, textarea, select

```ts
inputRecipe({ ctlSize: 'lg' }); // → "ms-control ms-control--size-lg ms-input"
```

```html
<input
  class="ms-control ms-control--size-base ms-input"
  type="email"
  name="email"
/>
<textarea class="ms-control ms-control--size-base ms-input" rows="3"></textarea>
<span class="ms-select">
  <select class="ms-control ms-control--size-base ms-input">
    …
  </select>
</span>
```

- Sizes come from `.ms-control` (`ctlSize`), so inputs line up with buttons of the same size.
- Invalid: `aria-invalid="true"`, or the browser's own validation once the user has interacted
  (`:user-invalid`, where supported).
- The select wrapper draws the chevron, so keep it.
- Customize: `--ms-input-*` and `--ms-control-*` [tokens](./component-tokens.md#input).

### Input group

One field frame around an input and what belongs to it: an icon, a prefix, a unit, a keyboard key,
a small button. As tall as an input of the same size, and it looks like one in every state.

```html
<div class="ms-control ms-control--size-base ms-input-group">
  <span class="ms-input-group__start" id="domain-prefix">https://</span>
  <input
    class="ms-control ms-control--size-base ms-input"
    name="domain"
    placeholder="example.com"
    aria-label="Domain"
    aria-describedby="domain-prefix"
  />
  <span class="ms-input-group__frame" aria-hidden="true"></span>
  <span class="ms-input-group__end">
    <button type="button" class="ms-input-group__clear …" aria-label="Clear">
      <!-- buttonRecipe({ btnIsIcon: true, ctlSize: 'xs' }), CLOSE_ICON__SVG -->
    </button>
  </span>
</div>
```

- The `__frame` after the input draws the border, the fill and the focus ring from the input's own
  state (`:focus`, `:disabled`, `[readonly]`, `aria-invalid`, `:user-invalid`), so keep that order.
  `ms-input-group--disabled` (`ingIsDisabled`) beside `disabled` on the input fades the rest too; a
  disabled `<fieldset>` does it by itself.
- `__start` and `__end` take an icon (`svg`), text or small buttons (`ms-button`), which get a
  size that fits the frame.
- `__clear` shows while the input has a value: it hides with `:placeholder-shown`, so the input
  needs a `placeholder` (a space will do). Emptying the input is your script's.
- Customize: `--ms-input-*` for the frame,
  `--ms-input-group-*` [tokens](./component-tokens.md#input-group) for the add-ons.

### Number input

A number typed as text, with − / + buttons in the frame of an [input group](#input-group).

```html
<div class="ms-control ms-control--size-base ms-input-group ms-number-input">
  <input
    class="ms-control ms-control--size-base ms-input"
    role="spinbutton"
    inputmode="numeric"
    aria-label="Replicas"
    aria-valuenow="2"
    aria-valuemin="1"
    aria-valuemax="10"
    value="2"
  />
  <span class="ms-input-group__frame" aria-hidden="true"></span>
  <span class="ms-input-group__end">
    <!-- buttonRecipe({ btnIsIcon: true, ctlSize: 'xs' }) + "ms-number-input__step" -->
    <button type="button" tabindex="-1" aria-label="Decrease" …>…</button>
    <button type="button" tabindex="-1" aria-label="Increase" …>…</button>
  </span>
</div>
```

The stepping, the arrow keys and reading the typed number are your script's (`NumberInput` in
React). Without one, use `<input type="number" class="… ms-input">`.

### One-time code

A short code (from an SMS, an authenticator app) in one cell per character. There is **one** real
input, laid over the cells with its text transparent, so pasting, autofill from a message,
password managers and screen readers work as with any input.

```html
<div class="ms-control ms-control--size-lg ms-one-time-code" dir="ltr">
  <input
    class="ms-one-time-code__input"
    name="code"
    inputmode="numeric"
    autocomplete="one-time-code"
    pattern=".{6}"
    aria-label="Code"
    value="48"
  />
  <span class="ms-one-time-code__cell" aria-hidden="true">4</span>
  <span class="ms-one-time-code__cell" aria-hidden="true">8</span>
  <span class="ms-one-time-code__cell" aria-hidden="true" data-active>
    <span class="ms-one-time-code__caret"></span>
  </span>
  <!-- … one per character -->
</div>
```

- Your script writes the characters into the cells and moves `data-active` with the caret
  (`OneTimeCodeInput` in React). The cells take every other state from the input: `:focus`,
  `:disabled`, `[readonly]`, `aria-invalid`, `:user-invalid`.
- `__cell--split` on the first cell of the second half leaves a wider gap before it.
- `dir="ltr"`: a code reads left to right in every language. The row still starts at the start
  side of an RTL section.
- Cells are squares of the control's height that give way on a narrow screen. Customize:
  `--ms-one-time-code-*` [tokens](./component-tokens.md#one-time-code), and `--ms-input-*` for the
  look.

### Calendar and date picker

A month to choose a day or a range from. Your script fills the grid, moves the focus and sets the
states; the styles draw them.

```html
<div class="ms-calendar" role="group" aria-label="Period">
  <div class="ms-calendar__header">
    <span class="ms-calendar__title" id="month" aria-live="polite">
      December 2026
    </span>
    <!-- buttonRecipe({ btnIsIcon: true, ctlSize: 'sm' }); the next one has `--end` -->
    <button type="button" aria-label="Previous month" …>
      <span class="ms-calendar__arrow ms-calendar__arrow--start"></span>
    </button>
    …
  </div>
  <table class="ms-calendar__grid" role="grid" aria-labelledby="month">
    <thead>
      <tr>
        <th class="ms-calendar__weekday" scope="col" aria-label="Monday">M</th>
        …
      </tr>
    </thead>
    <tbody>
      <tr>
        <td
          class="ms-calendar__cell"
          role="gridcell"
          aria-selected="true"
          data-range="start"
        >
          <button
            type="button"
            class="ms-calendar__day"
            tabindex="0"
            aria-label="Thursday, December 10, 2026"
          >
            10
          </button>
        </td>
        …
      </tr>
    </tbody>
  </table>
</div>
```

- On a cell: `aria-selected="true"` selects its day; `data-range` (`start`, `middle`, `end`) draws
  the band of a range. Set `aria-selected` on every day of it; a range of one day has no
  `data-range`.
- On a day: `aria-current="date"` is today (a dot), `data-outside` a day of another month,
  `aria-disabled="true"` one that can't be chosen.
- Six rows whatever the month, so a panel around it keeps its height.
- Customize: `--ms-calendar-*` [tokens](./component-tokens.md#calendar), e.g.
  `--ms-calendar-day-size`.

A date picker is an [input group](#input-group) with a calendar button at its end, and a panel:

```html
<div class="ms-popover ms-date-picker" role="dialog" aria-label="Choose dates">
  <div class="ms-date-picker__presets" role="group" aria-label="Presets">
    <button type="button" class="ms-date-picker__preset" aria-pressed="true">
      Last 30 days
    </button>
    …
  </div>
  <div class="ms-calendar" …>…</div>
</div>
```

The presets stand beside the calendar, on a phone over it.

### File upload

A place to choose files or drop them. The native input lies over the whole zone, unseen, so it
works with the keyboard, takes drops and submits with its form without a script.

```html
<label class="ms-file-upload">
  <input
    type="file"
    class="ms-file-upload__input"
    name="contract"
    accept=".pdf"
    title=""
  />
  <span class="ms-file-upload__frame"></span>
  <svg class="ms-file-upload__icon" aria-hidden="true">…</svg>
  <span class="ms-file-upload__text">
    <span class="ms-file-upload__title">Choose a file or drop it here</span>
    <span class="ms-file-upload__hint">PDF, up to 5 MB</span>
    <span class="ms-file-upload__files" aria-hidden="true">contract.pdf</span>
  </span>
</label>

<ul class="ms-file-upload__list" role="list" aria-label="Files">
  <li class="ms-file-upload__item">
    <span class="ms-file-upload__name" id="file-1">backup.sql.gz</span>
    <span class="ms-file-upload__meta">48 MB · 64%</span>
    <!-- buttonRecipe({ btnIsIcon: true, ctlSize: 'xs' }), CLOSE_ICON__SVG -->
    <button type="button" aria-label="Remove backup.sql.gz" …>…</button>
    <div class="ms-progress ms-progress--size-sm" role="progressbar" …>…</div>
    <!-- or <span class="ms-file-upload__error" role="alert">…</span> -->
  </li>
</ul>
```

- The `__frame` after the input draws the dashed edge and the focus ring in the input's own state
  (`:focus-visible`, `:disabled`, `aria-invalid`), so keep that order.
- Your script sets `data-dragging` on the label while files are over it, and writes the names of
  the chosen files into `__files`: the input's own text is unseen.
- `title=""` keeps the browser's "No file chosen" tooltip away.
- Customize: `--ms-file-upload-*` [tokens](./component-tokens.md#file-upload).

### Combobox

A field that picks from a list, one value or several. It looks like `ms-input` in every state and has
the chevron of `ms-select`; the list is a [menu](#menu) panel with a `listbox` in it. The markup is
below, the behaviour (filtering, `aria-activedescendant`, position) is yours in plain HTML; the React
`Combobox` brings it.

```html
<div class="ms-select ms-combobox ms-combobox--multiple">
  <div class="ms-combobox__field ms-control ms-control--size-base">
    <div class="ms-combobox__values">
      <span class="ms-tag ms-tag--size-base">
        <span class="ms-tag__label">Warsaw</span>
      </span>
      <input
        class="ms-combobox__input"
        role="combobox"
        aria-label="Regions"
        aria-autocomplete="list"
        aria-expanded="true"
        aria-controls="regions"
        aria-activedescendant="regions-fra"
        size="1"
      />
      <span class="ms-combobox__box"></span>
    </div>
  </div>
  <div class="ms-popover ms-menu ms-combobox__popup">
    <div
      role="listbox"
      id="regions"
      aria-label="Regions"
      aria-multiselectable="true"
    >
      <div class="ms-menu__item" role="option" aria-selected="true">
        <span class="ms-menu__item-text">Warsaw</span>
        <svg
          class="ms-menu__item-indicator"
          viewBox="0 0 16 16"
          aria-hidden="true"
        >
          <path d="M3.75 8.25l2.75 2.75 5.75-6" />
        </svg>
      </div>
      <div
        class="ms-menu__item"
        id="regions-fra"
        role="option"
        aria-selected="false"
        data-active="true"
      >
        <span class="ms-menu__item-text">
          Frankfurt
          <span class="ms-menu__item-description">eu-central-1 · 19 ms</span>
        </span>
      </div>
    </div>
  </div>
</div>
```

- `__box`, after the input, draws the field (edge, fill, focus ring) from the input's own state:
  `:focus`, `aria-invalid="true"`, `:user-invalid`, `aria-readonly="true"`. Keep it last in `__values`.
- `--multiple` (`cmbIsMultiple`): the tags wrap and the field grows by whole rows. Small tags
  (`ms-tag--size-sm`) in the sizes `xs` and `sm`.
- `--disabled` (`cmbIsDisabled`) dims the whole field; a disabled `<fieldset>` does it too.
- `__icon` before the input is the chosen option's icon. A custom select has a `<button>` for its
  `__input`, with a `__placeholder` in it while nothing is chosen.
- The popup is as wide as `--ms-popover-anchor-width` and at most `--ms-popover-available-height`
  tall: set them where you position it.

### Checkbox, radio, switch

```html
<label class="ms-choice">
  <span class="ms-checkbox">
    <input type="checkbox" class="ms-checkbox__input" name="terms" />
    <!-- CHECKBOX_ICON__SVG from @mainset/ui-core -->
  </span>
  <span>I accept the terms</span>
</label>

<label class="ms-choice">
  <input type="radio" class="ms-radio" name="plan" value="pro" />
  <span>Pro</span>
</label>

<label class="ms-choice">
  <span class="ms-switch">
    <input type="checkbox" role="switch" class="ms-switch__input" />
    <span class="ms-switch__thumb" aria-hidden="true"></span>
  </span>
  <span>Notifications</span>
</label>
```

- Checked in the current tone: put `ms-tone-success` on the label (or any ancestor) to re-color.
- The checkbox icon is an svg after the input (`CHECKBOX_ICON__SVG`), the switch thumb a span
  after it: nothing is drawn with pseudo-elements on inputs, which Firefox 78 can't render.
- The switch thumb moves along the inline axis (`margin-inline-start`), so "on" is at the inline
  end in LTR and RTL sections alike.
- Indeterminate: set the DOM property `input.indeterminate = true` (React: `chkIsIndeterminate`).

An option that needs a word more (a plan, a machine size, a visibility) is a card, all of it
clickable, the picked one outlined in the tone. They stay native radios: arrow keys move between
them, and they submit with the form.

```html
<fieldset>
  <legend>Machine</legend>
  <label class="ms-choice ms-choice--card">
    <input type="radio" class="ms-radio" name="machine" value="standard" />
    <span>Standard<span class="ms-choice__hint">2 CPU, 4 GB</span></span>
  </label>
  <label class="ms-choice ms-choice--card">
    <input type="radio" class="ms-radio" name="machine" value="large" />
    <span>Large<span class="ms-choice__hint">8 CPU, 16 GB</span></span>
  </label>
</fieldset>
```

The outline is drawn by the element after the radio, so keep them in this order. Tokens:
`--ms-choice-card-*`.

### Segmented control

One choice out of a few, as segments on a recessed track. It is a group of native radios, so it
submits and resets with its form and works without JS. Arrow keys move the choice (mirrored in
RTL sections), and Tab enters the group once.

```html
<div
  class="ms-segmented-control ms-segmented-control--size-base"
  role="radiogroup"
  aria-label="Accent"
>
  <label class="ms-segmented-control__item">
    <input
      type="radio"
      class="ms-segmented-control__input"
      name="accent"
      value="violet"
      checked
    />
    <span class="ms-segmented-control__label">Violet</span>
  </label>
  <label class="ms-segmented-control__item">
    <input
      type="radio"
      class="ms-segmented-control__input"
      name="accent"
      value="orange"
    />
    <span class="ms-segmented-control__label">Orange</span>
  </label>
</div>
```

- `--size-{sm|base|lg}` (`sgcSize`): as tall as a control of that size (28 / 36 / 44px); the
  track's padding and border come off the segments.
- `--full-width` (`sgcIsFullWidth`): the track fills its container, the segments share it.
- The radio is hidden but stays focusable; its label shows the focus ring. Segment corners are
  concentric with the track (`--ms-segmented-control-item-radius`).

### Slider

A native range input (keyboard, touch and assistive tech for free) on a drawn track, filled in
the current tone. The browser moves the thumb; the page sets `--ms-slider-progress` (0…1) on
the wrapper as the value changes (`sliderProgress(value, min, max)` computes it).

```html
<span class="ms-slider" style="--ms-slider-progress: 0.5">
  <input
    type="range"
    class="ms-slider__input"
    min="2"
    max="16"
    value="9"
    aria-label="Corner radius"
  />
  <span class="ms-slider__track" aria-hidden="true">
    <span class="ms-slider__fill"></span>
  </span>
</span>
<script>
  // plain HTML: keep the fill in step with the thumb
  input.addEventListener('input', () =>
    slider.style.setProperty(
      '--ms-slider-progress',
      (input.value - input.min) / (input.max - input.min),
    ),
  );
</script>
```

- The fill is a span growing from the inline start, so it follows the `dir` of its section (a
  gradient `to right` couldn't).
- The thumb gets the focus ring; a disabled input dims the track too.

### Label and field

```html
<div class="ms-field">
  <label class="ms-label ms-label--required" for="email">Email</label>
  <input
    class="ms-control ms-control--size-base ms-input"
    id="email"
    required
    aria-describedby="email-hint email-error"
    aria-invalid="true"
  />
  <p class="ms-field__hint" id="email-hint">We never share it</p>
  <p class="ms-field__error" id="email-error">Enter a valid email</p>
</div>
```

Wire `for` / `id`, `aria-describedby` and `aria-invalid` yourself in plain HTML; the React
`Field` does it for you.

### Fieldset

```html
<fieldset class="ms-fieldset" aria-describedby="topics-hint topics-error">
  <legend class="ms-fieldset__legend ms-label">Notify me about</legend>
  <p class="ms-field__hint" id="topics-hint">Sent to the project’s owner.</p>
  <div class="ms-fieldset__content">
    <label class="ms-choice">…</label>
    <label class="ms-choice">…</label>
  </div>
  <p class="ms-field__error" id="topics-error">Choose at least one</p>
</fieldset>
```

Controls that belong together (checkboxes, radios, the fields of an address): the browser's frame is
gone, the legend is an [`ms-label`](#label-and-field), the hint and the error are the field's.
Tokens: `--ms-fieldset-gap` (between the choices), `--ms-fieldset-legend-gap`,
`--ms-fieldset-content-gap`.

## Feedback and accessibility

### Spinner

```html
<span class="ms-spinner ms-spinner--size-sm" role="status">
  <span class="ms-visually-hidden">Loading</span>
</span>
```

A ring in `currentcolor` (so it follows the text, e.g. `on-solid` inside a solid button). Sizes
`xs`–`xl`; slower, not stopped, under reduced motion.

### Visually hidden

`ms-visually-hidden` hides from the screen and keeps it for assistive tech;
`ms-visually-hidden-focusable` shows it while focused (skip links).

## Overlays

Dialogs, drawers, popovers, tooltips and menus. ui-core has their classes and states; the
behaviour (focus, keyboard, positioning) is script: the [React components](../../react/docs/components.md#overlays-components),
or your own.

States are attributes, so any script can drive them: `data-state="open" | "closed"` runs the
enter / exit animations, `aria-expanded` / `aria-selected` / `aria-disabled` / `hidden` the rest.
Animations use the motion tokens, so they stop under reduced motion. Keep a closing element
rendered until its `animationend`.

### Dialog and drawer

```html
<div class="ms-backdrop ms-backdrop--visible"></div>
<div class="ms-overlay ms-overlay--placement-center">
  <div
    class="ms-dialog ms-dialog--size-sm"
    role="dialog"
    aria-modal="true"
    aria-labelledby="delete-title"
    data-state="open"
  >
    <div class="ms-dialog__header">
      <h2 class="ms-dialog__title" id="delete-title">Delete the project?</h2>
      <button class="… ms-button ms-button--icon" aria-label="Close">…</button>
    </div>
    <div class="ms-dialog__body">It can't be undone.</div>
    <div class="ms-dialog__footer">…actions</div>
  </div>
</div>
```

- `ms-overlay` is the fixed positioner above the backdrop: `--placement-center` (with a
  gutter), `start` / `end` (inline edges: they follow `dir`), `top` / `bottom`.
- `ms-dialog--size-{xs|sm|base|lg|xl|full}`; the body scrolls, header and footer stay. A long name in
  the title or the body breaks.
- A drawer is `ms-dialog--drawer` in an edge placement: full height at `start` / `end`, full
  width at `top` / `bottom`; the size is its depth. It slides in from its own edge, in RTL too.
- A form around the parts is `form.ms-dialog__form` (header, body and footer inside it): it lays
  them out as the panel does, so a submit button in the footer submits the fields in the body.

### Command palette

A dialog near the top of the screen: a search field over a list of [menu](#menu) rows.

```html
<div class="ms-overlay ms-overlay--placement-center">
  <div
    class="ms-dialog ms-command-palette"
    role="dialog"
    aria-modal="true"
    aria-label="Command palette"
    data-state="open"
  >
    <div class="ms-command-palette__search">
      <svg viewBox="0 0 16 16" aria-hidden="true">…</svg>
      <input
        class="ms-command-palette__input"
        role="combobox"
        aria-label="Search"
        aria-expanded="true"
        aria-controls="commands"
        aria-activedescendant="command-deploys"
        placeholder="Search…"
      />
      <button class="… ms-button ms-button--icon" aria-label="Close">…</button>
    </div>
    <div class="ms-command-palette__list">
      <div role="listbox" id="commands" aria-label="Commands">
        <div role="group" aria-labelledby="go-to">
          <div class="ms-menu__group-label" id="go-to" aria-hidden="true">
            Go to
          </div>
          <a
            class="ms-menu__item"
            role="option"
            id="command-deploys"
            tabindex="-1"
            aria-selected="true"
            data-active="true"
            href="/deploys"
          >
            <span class="ms-menu__item-text">Deploys</span>
            <span class="ms-menu__item-shortcut">
              <kbd class="ms-keyboard-key">D</kbd>
            </span>
          </a>
        </div>
      </div>
    </div>
  </div>
</div>
```

- 560px wide and 12% of the screen from its top (`--ms-command-palette-width`, `-offset`); on a phone it
  fills the width right at the top. It is half the screen high at most, the keyboard has the other half.
- `ms-menu__item-shortcut` holds the keys at a row's end; on a touch screen it isn't shown.

### Popover and tooltip

```html
<div class="ms-popover" role="dialog" aria-label="Filters" data-state="open">
  …
</div>
<div class="ms-tooltip" role="tooltip" id="copy-tip">Copy link</div>
```

Both are positioned by script (`position: fixed` + inline `top` / `left` from the real layout,
so they follow the section's direction). `ms-popover` is a surface panel, `ms-tooltip` a short
dark label (`hidden` while not shown), referenced by its trigger's `aria-describedby`.

### Menu

```html
<div class="ms-popover ms-menu" role="menu" aria-labelledby="actions-button">
  <button class="ms-menu__item" role="menuitem" tabindex="-1">Rename</button>
  <a class="ms-menu__item" role="menuitem" tabindex="-1" href="/export"
    >Export</a
  >
  <div class="ms-menu__separator" role="separator"></div>
  <div role="group" aria-labelledby="danger">
    <div class="ms-menu__group-label" id="danger" aria-hidden="true">
      Danger zone
    </div>
    <button
      class="ms-menu__item ms-menu__item--toned ms-tone-error"
      role="menuitem"
      tabindex="-1"
    >
      Delete
    </button>
  </div>
</div>
```

The highlighted item is the focused one. A context menu is the same markup, positioned at the pointer. Disabled items keep the focus (`aria-disabled="true"`).

A single choice (a language) is a group of `menuitemradio`s; the checked one shows its
`ms-menu__item-indicator` check mark (`--ms-menu-item-indicator-color`, the tone's text):

```html
<div role="group">
  <button
    class="ms-menu__item"
    role="menuitemradio"
    aria-checked="true"
    tabindex="-1"
  >
    English
    <svg class="ms-menu__item-indicator" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3.75 8.25l2.75 2.75 5.75-6" />
    </svg>
  </button>
</div>
```

In a listbox (`role="option"`: [combobox](#combobox)) the focus is elsewhere: `data-active="true"`
highlights a row, and `aria-selected="true"` shows its check mark. A longer row has its text in
`ms-menu__item-text`, with a second line in `ms-menu__item-description`; `ms-menu__message` stands in
for the rows when there are none ("No results").

## Disclosure

### Tabs

```html
<div class="ms-tabs ms-tabs--orientation-horizontal">
  <div class="ms-tabs__list" role="tablist" aria-label="Account">
    <button
      class="ms-tabs__tab"
      role="tab"
      aria-selected="true"
      aria-controls="p1"
      id="t1"
    >
      Profile
    </button>
    <button
      class="ms-tabs__tab"
      role="tab"
      aria-selected="false"
      tabindex="-1"
      id="t2"
    >
      Billing
    </button>
  </div>
  <div
    class="ms-tabs__panel"
    role="tabpanel"
    id="p1"
    aria-labelledby="t1"
    tabindex="0"
  >
    …
  </div>
</div>
```

`--orientation-vertical` puts the list beside the panel, its line on the panel's side (in RTL
too). The selected tab is in the current tone.

### Accordion item

```html
<div class="ms-disclosure">
  <h3 class="ms-disclosure__heading">
    <button
      class="ms-disclosure__trigger"
      aria-expanded="true"
      aria-controls="ship"
      id="ship-t"
    >
      Shipping <span class="ms-disclosure__icon" aria-hidden="true"></span>
    </button>
  </h3>
  <div
    class="ms-disclosure__panel"
    role="region"
    id="ship"
    aria-labelledby="ship-t"
  >
    <div class="ms-disclosure__panel-content">…</div>
  </div>
</div>
```

The chevron turns with `aria-expanded`. `data-state="closed"` collapses the panel to no height
and `visibility: hidden` (out of the tab order and the accessibility tree); the theme layer
animates it to its content's height (`--ms-disclosure-duration`), browsers without grid-row
transitions open it at once. A panel with the `hidden` attribute is simply not displayed. The
padding is on the content, so a collapsed panel has no leftover height.

**Native `<details>`**: opens and closes without script (static pages, before hydration) and is
a disclosure for assistive tech by itself. The `<summary>` is the trigger, its browser marker
hidden; the chevron turns while `open`. It opens at once (no height animation).

```html
<details class="ms-disclosure">
  <summary class="ms-disclosure__trigger">
    Shipping <span class="ms-disclosure__icon" aria-hidden="true"></span>
  </summary>
  <div class="ms-disclosure__panel-content">Free over 50 €.</div>
</details>
```

## Alerts and toasts

```html
<div
  class="ms-alert ms-background ms-border ms-surface ms-surface--variant-soft ms-tone-warning"
  role="alert"
>
  <span class="ms-alert__icon" aria-hidden="true">…</span>
  <div class="ms-alert__body">
    <div class="ms-alert__content">
      <p class="ms-alert__title">Payment failed</p>
      <div class="ms-alert__description">Your card was declined.</div>
    </div>
    <div class="ms-alert__actions">…</div>
  </div>
</div>
```

Colors come from the surface + tone (`surfaceRecipe({ srfTheme, srfVariant })`): the fill and the
icon take the tone, the text stays dark. Give every alert an icon (or say the kind in words), so
the tone isn't told by color alone. Use `role="alert"` for urgent messages, `role="status"` for the
rest. Where the alert is narrow — on a phone, in a dialog or a card — the actions go under the text;
that's what `ms-alert__body` is for. A long name in `ms-alert__content` breaks, in `ms-code` too: the
alert is never wider than its place.

Toasts are alerts with `ms-toast` (a raised panel with a shadow, enter / exit animations) in an
`<ol class="ms-toast-region">`, fixed in the block-end / inline-end corner. Announce them through
a live region that is already in the page: one added together with its content may not be read.

## Motion

### Animate

Entrance and exit animations from CSS alone. The modifiers say where it comes from, and combine
freely; the state says when it moves. Only `opacity` and `transform` change, so nothing around
it reflows. Under `prefers-reduced-motion` it is shown at once (no delay, no hidden wait).

```html
<!-- plays from the first paint: no JS needed -->
<h1 class="ms-animate ms-animate--state-enter ms-animate--slide-up">…</h1>
<li
  class="ms-animate ms-animate--state-enter ms-animate--fade ms-animate--slide-up"
  style="--ms-animate-delay: 160ms"
>
  …
</li>
```

| Prop / class                             | Values                                                    |
| ---------------------------------------- | --------------------------------------------------------- |
| `anmState` / `ms-animate--state-*`       | `enter` (default) · `exit` · `hidden` (held at the start) |
| `anmFade` / `ms-animate--fade`           | from transparent (default on)                             |
| `anmSlide` / `ms-animate--slide-*`       | `up` (rises into place) · `down`                          |
| `anmZoom` / `ms-animate--zoom-*`         | `in` (grows into place) · `out`                           |
| `anmDuration` / `ms-animate--duration-*` | `fast` `base` `slow` `slower` (default) `slowest`         |

Leave the fade out for a page's largest text: Chrome counts its Largest Contentful Paint only
once it's visible, so a headline fading in from 0 is reported late. An entrance holds nothing
once it ends, so a hover effect on the same element still works. Customize:
`--ms-animate-slide-distance`, `--ms-animate-zoom-{in,out}-scale`,
`--ms-animate-easing-{enter,exit}`, `--ms-animate-duration`.

### Hover effects

Small motion on hover, for a pointer that can hover (any of them, so a touchscreen laptop with a
mouse gets it too, a phone doesn't), and never under `prefers-reduced-motion`. Colors stay with
the element (`srfHover`, `txtColorHover`).

| Class                    | Effect                                                          |
| ------------------------ | --------------------------------------------------------------- |
| `ms-hover--lift`         | rises (`--ms-hover-lift-distance`, 0.25rem)                     |
| `ms-hover--zoom`         | grows (`--ms-hover-zoom-scale`, 1.05): media in a card          |
| `ms-hover--nudge-end`    | moves toward the inline end (follows RTL)                       |
| `ms-hover--nudge-up-end` | up and toward the end: a ↗ arrow                                |
| `ms-hover--group`        | hovering or keyboard-focusing it plays its descendants' effects |

```html
<a
  class="ms-surface ms-surface--variant-outlined ms-surface--hover-border ms-hover--group ms-hover--lift"
  href="/docninja"
>
  DocNinja <svg class="ms-hover--nudge-up-end" aria-hidden="true">…</svg>
</a>
```

From JS, `hoverRecipe({ hvrEffect, hvrIsGroup })` returns just these classes (no base class), for
any element or an icon's `className`.

## Data display

### Badge

```html
<span
  class="ms-badge ms-badge--size-sm ms-background ms-border ms-surface ms-surface--variant-soft ms-tone-success"
>
  Live
</span>
```

A short label in one line: a status, a count, "New". `badgeRecipe({ srfTheme, srfVariant, bdgSize })`
returns the classes. Without a variant it's neutral (`--ms-badge-background`, `--ms-badge-color`).
`bdgSize`: `base` 24px · `sm` 20px, for a table row or beside a heading. Use `soft` for statuses;
`solid` shouts, so keep it for a count that asks for attention.

### Tag

```html
<span class="ms-tag ms-tag--size-base">
  <span class="ms-tag__label" id="env-label">Production</span>
  <button
    type="button"
    class="ms-tag__remove"
    id="env-remove"
    aria-label="Remove"
    aria-labelledby="env-remove env-label"
  >
    <!-- CLOSE_ICON__SVG from @mainset/ui-core -->
  </button>
</span>
```

A small value the person chose and can take away: a filter, a recipient, a chosen option. A
**badge** says what state something is in, and nobody removes it; a **tag** is a value somebody
put there. So a tag is always neutral, however many stand in a row, and a badge may take a tone.

- `tagSize`: `base` 24px · `sm` 20px.
- The × takes clicks on 24px in both sizes, without making the tag taller: keep 4px between tags.
- A text longer than `--ms-tag-max-width` (15rem) is cut with an ellipsis; give the tag a `title`
  where that can happen.

### Icon tile

An icon on a small tile, beside a feature's title or a list row; painted from the current tone.
Decorative: the text beside it carries the meaning.

```html
<span
  class="ms-icon-tile ms-icon-tile--size-base ms-icon-tile--shape-square ms-icon-tile--variant-outlined"
  aria-hidden="true"
>
  <svg>…</svg>
</span>
```

| Prop         | Values                                                            |
| ------------ | ----------------------------------------------------------------- |
| `ictVariant` | `outlined` (default: neutral tile, toned icon) · `soft` · `solid` |
| `ictShape`   | `square` (default) · `circle`                                     |
| `ictSize`    | `sm` (2rem) · `base` (2.5rem) · `lg` (2.75rem)                    |

### Table

```html
<div class="ms-table-wrapper" tabindex="0" role="region" aria-label="Invoices">
  <table class="ms-table ms-table--hoverable ms-table--size-sm">
    <thead>
      <tr>
        <th class="ms-table__cell" scope="col" aria-sort="ascending">
          <button class="ms-table__sort" type="button">
            Invoice<span class="ms-table__sort-icon" aria-hidden="true"></span>
          </button>
        </th>
        <th class="ms-table__cell ms-table__cell--align-end" scope="col">
          Amount
        </th>
      </tr>
    </thead>
    <tbody>
      <tr aria-selected="true">
        <th class="ms-table__cell" scope="row">INV-001</th>
        <td class="ms-table__cell ms-table__cell--align-end">1,250.00</td>
      </tr>
    </tbody>
  </table>
</div>
```

The wrapper scrolls a table wider than its container (and, with a `max-block-size`, taller: then
`ms-table--sticky-header` keeps the header row in view). Modifiers: `--size-{sm|base|lg}`
(density), `--striped`, `--hoverable`, `--bordered` (lines between columns too).
`ms-table-wrapper--framed` puts a rounded frame on the wrapper, whose overflow clips the header's
corners; a grid with lines on every side is both.
`ms-table__cell--align-{start|center|end}` aligns a column; `end` is the one for numbers: tabular
figures, on one line.
A selected row is `tr[aria-selected="true"]`, in the current tone.

```html
<div class="ms-table-wrapper ms-table-wrapper--framed">
  <table class="ms-table ms-table--stacked-below-md" role="table">
    <thead role="rowgroup">
      <tr role="row">
        <th class="ms-table__cell" role="columnheader" scope="col">Release</th>
        <th class="ms-table__cell" role="columnheader" scope="col">Started</th>
        <th class="ms-table__cell" role="columnheader" scope="col">
          <span class="ms-visually-hidden">Actions</span>
        </th>
      </tr>
    </thead>
    <tbody role="rowgroup">
      <tr role="row">
        <th class="ms-table__cell" role="rowheader" scope="row">
          Retry failed card payments
        </th>
        <td class="ms-table__cell" role="cell" data-label="Started">
          <div class="ms-table__value">1 hour ago</div>
        </td>
        <td class="ms-table__cell" role="cell">
          <button class="… ms-button">Redeploy</button>
        </td>
      </tr>
    </tbody>
  </table>
</div>
```

`--stacked-below-{sm|md|lg}` is for a table that doesn't fit a phone: below that breakpoint every row
is a block. Its row header (or its first cell) is the title; the last cell, without a `data-label`,
sits at the end of the title (the actions); every other cell is a line, its `data-label` in a column
`--ms-table-stacked-label-width` wide and its `__value` beside it. An empty cell takes no line, a cell
across the table (`colspan`) takes the whole width. The header row is visually hidden; a column's name shows only
while the keyboard is on its sort button. In a wrapper without a frame, the rows line up with the text
around the table (not with `--hoverable` or `--striped`: a row's background needs its padding).
Write the roles: a changed `display` takes a table's own semantics away.

Sorting: the header label is a `__sort` button; only the sorted column has `aria-sort`, which
turns its `__sort-icon` into a chevron up (`ascending`) or down (`descending`). Sorting the rows
is yours.

A row to select starts with a `__selection` cell: its checkbox in a label with room around it.

```html
<tr role="row" aria-selected="true">
  <td class="ms-table__selection ms-table__cell" role="cell">
    <label class="ms-table__selection-target" data-label="Select INV-001">
      <span class="ms-checkbox">
        <input
          class="ms-checkbox__input"
          type="checkbox"
          aria-label="Select INV-001"
          checked
        />
        <svg class="ms-checkbox__icon">…</svg>
      </span>
    </label>
  </td>
  <th class="ms-table__cell" role="rowheader" scope="row">INV-001</th>
</tr>
```

The same cell as a `th` in the header selects all rows (`indeterminate` while some are). A stacked
table keeps it on the page, with its `data-label` beside it.

### Selection bar

```html
<div
  class="ms-selection-bar"
  data-state="open"
  role="group"
  aria-labelledby="selected"
  tabindex="-1"
>
  <div class="ms-selection-bar__summary">
    <span class="ms-selection-bar__count" id="selected" role="status">
      3 selected
    </span>
    <button class="… ms-button" aria-label="Clear the selection">…</button>
  </div>
  <div class="ms-selection-bar__actions">
    <button class="… ms-button">Send a reminder</button>
  </div>
</div>
```

What to do with the selected rows, on a panel at the bottom of the viewport. It goes after the list,
in the same parent: `position: sticky`, so it stays in view as long as the list does, and never
covers its last row. While nothing is selected keep it in the page, empty, with
`data-state="closed"` and no `role`: only a status that was there before is announced. When the
button that emptied the selection had the focus, move it to the bar.
Tokens: `--ms-selection-bar-*` (`-offset`: how far from the bottom).

### Sortable list

```html
<div class="ms-sortable-list">
  <ul class="ms-sortable-list__items" role="list" aria-label="Stages">
    <li class="ms-sortable-list__item" data-state="dragging">
      <span
        class="ms-sortable-list__handle"
        role="button"
        tabindex="0"
        aria-label="Move Draft"
        aria-keyshortcuts="ArrowUp ArrowDown"
      >
        <svg aria-hidden="true">…</svg>
      </span>
      Draft
    </li>
    <li class="ms-sortable-list__item" data-drop="after">…</li>
  </ul>
  <span class="ms-visually-hidden" role="status">Draft: 2 of 3</span>
</div>
```

A list that people put in order. The dragging is a script's: `draggable="true"` on an item while its handle is
pressed, `data-state="dragging"` on it while it moves, and `data-drop="before"` or `"after"` on the item it is
over, for the line where it will land. The handle is a `span`: Firefox starts no drag from a `<button>`.
Tokens: `--ms-sortable-list-*` (`-gap`: between the items).

### Empty state

```html
<div class="ms-empty-state ms-empty-state--size-base">
  <span class="ms-empty-state__icon" aria-hidden="true"><svg>…</svg></span>
  <p class="ms-empty-state__title">No domains yet</p>
  <div class="ms-empty-state__description">
    Add the address your customers will type.
  </div>
  <div class="ms-empty-state__actions">
    <button class="… ms-button">Add a domain</button>
  </div>
</div>

<!-- it failed to load: announced, a toned icon, and a way to try again -->
<div class="ms-empty-state ms-empty-state--size-sm" role="alert">
  <span
    class="ms-empty-state__icon ms-empty-state__icon--toned ms-tone-error"
    aria-hidden="true"
    ><svg>…</svg></span
  >
  <p class="ms-empty-state__title">Couldn’t load the activity</p>
  <div class="ms-empty-state__actions">
    <button class="… ms-button">Try again</button>
  </div>
</div>
```

What a list, a table or a card shows when it has nothing: a title, one or two sentences and the
action that changes it, centered, in lines of about 42 characters
(`--ms-empty-state-text-width`). Everything but the title is optional. It has no border or
background: it sits in a card or a table cell (`<td colspan="4">`). `--size-base` fills a page area,
`--size-sm` a card or a cell. Tokens: `--ms-empty-state-*`.

### Description list

```html
<dl class="ms-description-list ms-description-list--layout-row">
  <div class="ms-description-list__item">
    <dt class="ms-description-list__term">Region</dt>
    <dd class="ms-description-list__value">Frankfurt (eu-central)</dd>
  </div>
  <div class="ms-description-list__item">
    <dt class="ms-description-list__term">Plan</dt>
    <dd class="ms-description-list__value">Team</dd>
  </div>
</dl>
```

The facts of one thing: muted terms, values in the text color. `--layout-row`: the terms are a
column `--ms-description-list-term-width` wide; where less than
`--ms-description-list-value-min-width` is left beside it (a phone, a narrow card), every value goes
under its term. `--layout-stacked`: always under it. `--divided`: a hairline between rows. A long value
(a URL, a key) breaks anywhere. Tokens: `--ms-description-list-*`.

### Avatar

```html
<span
  class="ms-avatar ms-avatar--size-sm ms-tone-info"
  role="img"
  aria-label="Ada Lovelace"
>
  AL
  <img src="/ada.png" alt="" />
</span>

<div class="ms-avatar-group" role="group" aria-label="Members">
  <span class="ms-avatar">…</span>
  <span class="ms-avatar">…</span>
</div>
```

A box of `--size-{xs…xl}`, `--shape-circle` (default) or `--shape-square`. The `img` lies over
the fallback (initials, an `svg`), so the fallback shows until the picture loads; remove the
`img` if it fails. The fallback is neutral; a tone class (`ms-tone-info`) paints it in that tone.
The sizes are the heights of the controls beside it (28 · 36 · 44px). In a group, each
avatar slides under the previous one (`--ms-avatar-group-overlap`) with a ring in the page color.

### Skeleton

```html
<div aria-busy="true">
  <span
    class="ms-skeleton ms-skeleton--variant-circle"
    aria-hidden="true"
  ></span>
  <span class="ms-skeleton-lines" aria-hidden="true">
    <span class="ms-skeleton ms-skeleton--variant-text"></span>
    <span class="ms-skeleton ms-skeleton--variant-text"></span>
  </span>
  <span class="ms-skeleton ms-skeleton--variant-rect" aria-hidden="true">
    <h2>Content to load</h2>
  </span>
</div>
```

`text` (a line), `rect` (size it yourself) or `circle`. With content inside, it takes the
content's size and hides it. In `ms-skeleton-lines`, the last line is shorter. It pulses, and
stops under reduced motion. Skeletons are decorative: mark the loading region `aria-busy`.

### Progress

```html
<div
  class="ms-progress ms-progress--size-sm ms-tone-success"
  role="progressbar"
  aria-label="Upload"
  aria-valuemin="0"
  aria-valuemax="100"
  aria-valuenow="40"
  style="--ms-progress-value: 0.4"
>
  <span class="ms-progress__bar"></span>
</div>
```

The bar fills from the inline start to `--ms-progress-value` (0–1), in the current tone.
`ms-progress--indeterminate` (no `aria-valuenow`) runs a bar across instead; slower under reduced
motion.

### Meter

```html
<div
  class="ms-meter"
  role="meter"
  aria-labelledby="recipients-label"
  aria-valuemin="0"
  aria-valuemax="5000"
  aria-valuenow="4200"
  aria-valuetext="4,200 / 5,000 recipients"
>
  <span class="ms-meter__label" id="recipients-label">This month</span>
  <span class="ms-meter__value">4,200 / 5,000 recipients</span>
  <div
    class="ms-progress ms-progress--size-sm ms-tone-warning"
    style="--ms-progress-value: 0.84"
  >
    <span class="ms-progress__bar"></span>
  </div>
</div>
```

An amount used against a limit (recipients this month, storage): the label and the amount on one
row, an `ms-progress` bar under them in a tone (`warning` from 80% of the limit, `error` at it).
It's a `meter`, not a `progressbar`: a measurement within a range, not a task that finishes. Its
label and amount are inside it, so it's named by the label and read once, with the amount as its
`aria-valuetext`. Over the limit, `aria-valuenow` stays at the maximum and the text tells the
real amount ("5,500 / 5,000"). Without a limit it's the label and the amount only, with no role
and no bar. Tokens: `--ms-meter-*`.

### Stat

```html
<div
  class="ms-grid ms-grid--display-grid ms-grid--columns-1 ms-grid--columns@sm ms-layout ms-layout--gap-size-base"
  style="--ms-grid-columns-at-sm: repeat(2, minmax(0, 1fr))"
>
  <dl class="ms-card ms-surface ms-stat">
    <dt class="ms-stat__label">Delivered</dt>
    <dd class="ms-stat__value">
      12,480 <span class="ms-stat__unit">emails</span>
    </dd>
    <dd class="ms-stat__hint ms-stat__hint--toned ms-tone-success">
      +4% on last week
    </dd>
  </dl>
  <dl class="ms-card ms-surface ms-stat">
    <dt class="ms-stat__label">Bounce rate</dt>
    <dd class="ms-stat__value">0.4%</dd>
    <dd class="ms-stat__hint">Last 30 days</dd>
  </dl>
</div>
```

A labelled number for a dashboard: a muted label over a large value, an optional unit after it
and a hint under it (a period, a change). It's a `dl` of its own (the label is the term, the
value and the hint describe it), so a screen reader reads "Delivered, 12,480 emails", and one
stat needs no list around it. `__hint--toned` with a tone colors a change that is good or bad
news; its words carry the news ("+4%", "−2%"), the color only adds to them. Lay several out with
the [grid](#grid), on [cards](#card) or not. Tokens: `--ms-stat-*`.

### Secret value

```html
<div
  class="ms-secret-value"
  data-state="hidden"
  role="group"
  aria-label="API_KEY"
>
  <span class="ms-secret-value__value" translate="no">
    <span class="ms-secret-value__mask" aria-hidden="true">••••••••••••</span>
    <span class="ms-visually-hidden">Hidden</span>
  </span>
  <button class="ms-button …" type="button">Reveal</button>
</div>

<div
  class="ms-secret-value"
  data-state="revealed"
  role="group"
  aria-label="API_KEY"
  style="--ms-secret-value-duration: 30s"
>
  <span class="ms-secret-value__value" translate="no">sk_live_…</span>
  <span class="ms-secret-value__timer" role="timer">Hides in 30 s</span>
  <button class="ms-button …" type="button">Hide</button>
</div>
```

A secret shown on request: `data-state` is `hidden`, `revealing` or `revealed`. While hidden,
the box holds a fixed-length `__mask` (it must not tell the value's length) and a visually hidden
word for screen readers. Once revealed, the value is the box's text (never an attribute: no
`title`, no input `value`) and a click selects all of it. When it hides by itself, a `__timer` tells
the time left, and a bar along the box's bottom edge runs out over `--ms-secret-value-duration`, in
the tone (`ms-tone-*`): the script hides the value and removes it from the page, the bar only
shows the time. Without a duration there's no bar.

### Timeline

```html
<ol class="ms-timeline" aria-label="Delivery">
  <li class="ms-timeline__item">
    <span class="ms-timeline__marker" aria-hidden="true"></span>
    <div class="ms-timeline__content">
      <p class="ms-timeline__title">Sent</p>
      <time class="ms-timeline__time" datetime="2026-12-21T10:00:04Z">
        10:00:04
      </time>
    </div>
  </li>
  <li class="ms-timeline__item ms-timeline__item--toned ms-tone-success">
    <span class="ms-timeline__marker" aria-hidden="true"></span>
    <div class="ms-timeline__content">
      <p class="ms-timeline__title">Delivered</p>
      <time class="ms-timeline__time" datetime="2026-12-21T10:00:06Z">
        10:00:06
      </time>
      <div class="ms-timeline__detail">Accepted by mx.example.com</div>
    </div>
  </li>
</ol>
```

Events one under the other, in order (a message's delivery, an audit log): a round marker at the
inline start, a line from each marker to the next, the title with its time beside it (under it
when there's no room) and an optional detail below. `__item--toned` with a tone (`ms-tone-success`,
`ms-tone-error`…) colors the marker; without it the marker is neutral. The marker is decorative
(`aria-hidden`): the title says what happened ("Bounced", not only a red dot). The time is a
`<time datetime>`, so it's machine-readable whatever its text. For where someone is in a flow (a
wizard), use [Steps](#steps). Tokens: `--ms-timeline-*`.

## Navigation

### Pagination

```html
<nav class="ms-pagination ms-pagination--size-sm" aria-label="Pagination">
  <ul class="ms-pagination__list">
    <li>
      <button class="ms-button ms-button--icon …" aria-label="Previous page">
        <span
          class="ms-pagination__arrow ms-pagination__arrow--start"
          aria-hidden="true"
        ></span>
      </button>
    </li>
    <li>
      <button class="ms-button ms-pagination__page …" aria-label="Page 1">
        1
      </button>
    </li>
    <li><span class="ms-pagination__ellipsis" aria-hidden="true">…</span></li>
    <li>
      <button
        class="ms-button ms-pagination__page …"
        aria-current="page"
        aria-label="Page 6"
      >
        6
      </button>
    </li>
    …
  </ul>
</nav>
```

Pages are buttons (`buttonRecipe()`, or links with `btnAs="a"`) at least as wide as they are
tall; give them the `ctlSize` of `ms-pagination--size-*`, which sizes the ellipses. The current
page is a plain button, the others are `ghost` ones in the `base` tone, so only one looks pressed
in. The arrows (`__arrow--start`, `__arrow--end`) are drawn in CSS and turn with the direction.
`paginationRange({ page, pageCount, siblingCount, boundaryCount })` returns which pages to show,
with `'ellipsis'` for the gaps, for any template. Its length doesn't change between pages, so the
buttons don't move under the pointer.

### Breadcrumb

```html
<nav class="ms-breadcrumb" aria-label="Breadcrumb">
  <ol class="ms-breadcrumb__list">
    <li class="ms-breadcrumb__item">
      <a class="ms-breadcrumb__link" href="/">Home</a>
      <span class="ms-breadcrumb__separator" aria-hidden="true">/</span>
    </li>
    <li class="ms-breadcrumb__item">
      <span class="ms-breadcrumb__link" aria-current="page">Install</span>
    </li>
  </ol>
</nav>
```

The separators are in the markup (`aria-hidden`), so a screen reader doesn't read them.

### Steps

```html
<ol class="ms-steps" aria-label="Setup">
  <li class="ms-steps__item" data-state="complete">
    <span class="ms-steps__marker" aria-hidden="true"><svg>…check</svg></span>
    <span class="ms-steps__label">
      Your name<span class="ms-visually-hidden"> (completed)</span>
    </span>
  </li>
  <li class="ms-steps__item" data-state="current" aria-current="step">
    <span class="ms-steps__marker" aria-hidden="true">2</span>
    <span class="ms-steps__label">Your workspace</span>
  </li>
</ol>
```

Where a person is in a short flow (a wizard, an onboarding): `data-state` is `complete`,
`current` or `upcoming`. The markers are `aria-hidden`: the list says the order, `aria-current`
the current step, and a visually hidden word the completed ones. The complete steps and their
lines take the tone (`ms-tone-*`); the labels truncate, so keep them short.

### Nav list

```html
<nav aria-label="Docs">
  <ul class="ms-nav-list ms-nav-list--variant-soft">
    <li class="ms-nav-list__item">
      <a class="ms-nav-list__link" href="/docs" aria-current="page">
        <span class="ms-nav-list__icon" aria-hidden="true"><svg>…</svg></span>
        <span class="ms-nav-list__label">Introduction</span>
      </a>
    </li>
    <li class="ms-nav-list__item">
      <details class="ms-nav-list__group" open>
        <summary class="ms-nav-list__group-label">
          <span>Elements</span>
          <span class="ms-disclosure__icon" aria-hidden="true"></span>
        </summary>
        <ul class="ms-nav-list ms-nav-list--variant-soft">
          <li class="ms-nav-list__item">
            <a class="ms-nav-list__link" href="/docs/button">Button</a>
          </li>
        </ul>
      </details>
    </li>
  </ul>
</nav>
```

A vertical list of links (a sidebar, the contents of a page): whole rows, start-aligned, long
labels wrap. An `__icon` before the `__label` is optional; what follows the label (a count) sits at
the end of the row. The current link is the one with `aria-current` (`page`, `location`, …).
`navVariant`: `soft` (default) fills the current row, in neutral; `line` marks it on a guide
line along the list, for "On this page". A nested list (in an `__item`, or a `details.__group`
that opens without script) is indented on a guide line; a `line` list nested in a `line` list
stays on its parent's line, its links indented. Tokens: `--ms-nav-list-*`.

NOTE on direction: `›` (U+203A) is mirrored by the browser in RTL text, so a `›` breadcrumb
separator points the right way in an RTL section without any CSS. An icon separator would need
mirroring.
