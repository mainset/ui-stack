# Blocks

Blocks are compositions whose structure is defined: a page's skeleton, its header, its plans.
Their classes start with `ms-block-`. Like elements, each has two layers — the normalize layer
(where the parts sit and how they move) and the theme layer (the look) — and their tokens are
`--ms-block-*`. In React they're `@mainset/react/blocks` ([Blocks in React](../../react/docs/blocks.md)),
which also adds the behaviour: measuring the panels' modes, the overlay stack, the header's scroll
state.

## Layout (`ms-block-layout`)

A grid: the navbar, the content and the aside side by side, then a full-width footer row. The
header spans every row (a sticky box never leaves its grid area), so it stays on top through the
whole page; the content and the panels written after it start below its height. **Write the
header first.** The window scrolls; the header and the panels stick.

```html
<div
  class="ms-block-layout ms-block-layout--navbar-mode-overlay ms-block-layout--navbar-mode-push@lg ms-block-layout--navbar-collapsible-hide"
>
  <a
    class="ms-block-layout__skip-link ms-visually-hidden-focusable"
    href="#content"
  >
    Skip to content
  </a>
  <header
    class="ms-block-layout__header ms-block-layout__header--position-sticky ms-block-layout__header--variant-solid"
  >
    …
  </header>
  <nav class="ms-block-layout__panel ms-block-layout__navbar" aria-label="Main">
    <div class="ms-block-layout__panel-content">…</div>
  </nav>
  <main class="ms-block-layout__content" id="content">
    …
    <footer class="ms-block-layout__footer">…</footer>
  </main>
</div>
```

| Class                                       | What                                                                      |
| ------------------------------------------- | ------------------------------------------------------------------------- |
| `__header`                                  | one row (flex), `--ms-block-layout-header-height` tall                    |
| `__panel` + `__navbar` / `__aside`          | a side panel, at the inline start / end; `__panel-content` inside         |
| `__content`                                 | the page, between the panels                                              |
| `__footer`                                  | the content's last child (at its end), or the layout's (a full-width row) |
| `__toggle` + `__toggle--navbar` / `--aside` | a button that shows a panel: hidden where its panel can't collapse        |
| `__label`                                   | text hidden (still announced) while its panel is a rail                   |
| `__skip-link`                               | with `ms-visually-hidden-focusable`: shown at the top start while focused |

### Modifiers

| Modifier (on the root)                                          | Options                                                                                  |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `--navbar-mode-*`, `--aside-mode-*` (responsive, `@sm` … `@xl`) | `push` · `overlay`                                                                       |
| `--navbar-collapsible-*`, `--aside-collapsible-*`               | `hide` (default) · `rail` · `none`                                                       |
| `--navbar-full-height`                                          | the navbar runs the whole height, the header beside it                                   |
| `--nested`                                                      | inside another layout's content: its own height, its panels stuck below the outer header |

| Modifier (on `__header`) | Options                                                                 |
| ------------------------ | ----------------------------------------------------------------------- |
| `--position-*`           | `sticky` (default) · `fixed` (the page runs under it) · `static`        |
| `--variant-*`            | `solid` (default) · `transparent` · `frosted` · `elevated`              |
| `--scrolled-variant-*`   | the look while it has `data-scrolled`                                   |
| `--hidden-on-scroll`     | slides away while it has `data-hidden` (never while it holds the focus) |

### State attributes

Scripts set them; the CSS reads them:

| Attribute        | On                        | Means                                         |
| ---------------- | ------------------------- | --------------------------------------------- |
| `data-collapsed` | a panel in `push` mode    | collapsed: no width (`hide`), or a rail       |
| `data-open`      | a panel in `overlay` mode | slid in over the content                      |
| `data-scrolled`  | `__header`                | the page has scrolled: `--scrolled-variant-*` |
| `data-hidden`    | `__header`                | slid away (`--hidden-on-scroll`)              |

Each panel exposes its current mode as `--ms-block-layout-panel-mode` (`push` / `overlay`), for
a script to read with `getComputedStyle()`. An open `overlay` panel is a modal dialog: give it
`role="dialog"` and `aria-modal="true"`, a backdrop (`ms-backdrop`), and trap the focus in it.

### Tokens

`--ms-block-layout-*`: the sizes of the header and the panels, their colors, how long they slide.
Every one with its default: [Layout tokens](./component-tokens.md#layout).

The color tokens are set on every theme root (`[data-theme]`), so a dark section gets its own.
A taller header on large screens is one override:

```css
@media (min-width: 62rem) {
  :root {
    --ms-block-layout-header-height: 5rem;
  }
}
```

## Page header (`ms-block-page-header`)

The top of a page or of a section. The actions sit beside the text, and go under it where less than
`--ms-block-page-header-text-min-width` would be left for it.

```html
<header class="ms-block-page-header">
  <div class="ms-block-page-header__breadcrumb">…</div>
  <div class="ms-block-page-header__text">
    <div class="ms-block-page-header__title">
      <h1 class="ms-heading">Deploys</h1>
      <span class="ms-badge …">Paused</span>
    </div>
    <p class="…">Every release of this project, newest first.</p>
  </div>
  <div class="ms-block-page-header__actions">
    <button class="… ms-button">Deploy</button>
  </div>
</header>
```

It has no look of its own: the parts inside are elements. A settings section is one in the `__body`
of a [card](./elements.md#card), the buttons in the card's `__footer`.

## Sign in (`ms-block-sign-in`)

A narrow column (`--ms-block-sign-in-width`) with a `__logo` over a card. In the card: a page header,
`__providers` (full-width buttons), a `__divider` and the form.

```html
<div class="ms-block-sign-in">
  <div class="ms-block-sign-in__logo">…</div>
  <div class="ms-card ms-surface">
    <header class="ms-block-page-header">…</header>
    <div class="ms-block-sign-in__providers">…</div>
    <div class="ms-block-sign-in__divider">or</div>
    <form>…</form>
  </div>
</div>
```

## Pricing (`ms-block-pricing`)

As many plans in a row as fit (`--ms-block-pricing-plan-min-width`), all of one height. A plan is a
card with four rows; browsers with `subgrid` (2023) line them up from plan to plan.

```html
<ul class="ms-block-pricing" role="list">
  <li
    class="ms-card ms-surface ms-block-pricing__plan ms-block-pricing__plan--highlighted"
  >
    <div class="ms-block-pricing__header">
      <div class="ms-block-pricing__title">
        <h3 class="ms-heading">Team</h3>
        <span class="ms-badge …">Most teams</span>
      </div>
      <p class="…">For a product that people rely on.</p>
    </div>
    <p class="ms-block-pricing__price">
      <span class="ms-text--size-xxl …">€24</span> a month
    </p>
    <div class="ms-block-pricing__action">…</div>
    <ul class="ms-block-pricing__features">
      <li class="ms-list__item">…</li>
    </ul>
  </li>
</ul>
```

`--highlighted` frames the plan to look at first in the tone.
