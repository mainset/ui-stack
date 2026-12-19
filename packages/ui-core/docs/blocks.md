# Blocks

Blocks are compositions whose structure is defined: a whole page skeleton, not a part of one.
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

| Token                                     | Default                                     |
| ----------------------------------------- | ------------------------------------------- |
| `--ms-block-layout-header-height`         | `4rem`                                      |
| `--ms-block-layout-header-padding-inline` | `--ms-spacing-scale-component-sm`           |
| `--ms-block-layout-header-gap`            | `--ms-spacing-scale-component-xs`           |
| `--ms-block-layout-navbar-width`          | `16rem`                                     |
| `--ms-block-layout-aside-width`           | `20rem`                                     |
| `--ms-block-layout-rail-width`            | `4rem`                                      |
| `--ms-block-layout-panel-padding`         | `--ms-spacing-scale-component-xs`           |
| `--ms-block-layout-overlay-gutter`        | `3.5rem`: room left beside an overlay panel |
| `--ms-block-layout-footer-padding`        | `--ms-spacing-scale-component-sm`           |
| `--ms-block-layout-frosted-opacity`       | `0.8`                                       |
| `--ms-block-layout-frosted-blur`          | `1.5rem`                                    |
| `--ms-block-layout-duration`              | `--ms-duration-slow`                        |
| `--ms-block-layout-header-background`     | `--ms-color-bg-default`                     |
| `--ms-block-layout-header-shadow`         | `--ms-shadow-base` (`elevated`)             |
| `--ms-block-layout-panel-background`      | `--ms-color-bg-default`                     |
| `--ms-block-layout-overlay-shadow`        | `--ms-shadow-xl`                            |
| `--ms-block-layout-border-color`          | `--ms-color-border-subtle`                  |

The color tokens are set on every theme root (`[data-theme]`), so a dark section gets its own.
A taller header on large screens is one override:

```css
@media (min-width: 62rem) {
  :root {
    --ms-block-layout-header-height: 5rem;
  }
}
```
