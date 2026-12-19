import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * How a panel (`__navbar`, `__aside`) shows, per breakpoint:
 * `push`    in the flow: open, it takes its width beside the content; collapsed, it hides or
 *           turns into a rail (`*Collapsible`)
 * `overlay` out of the flow: `data-open` slides it in over the content, from its edge
 */
const BLOCK_LAYOUT__PANEL_MODE__OPTIONS = ['push', 'overlay'] as const;

/** What a collapsed `push` panel turns into: nothing (`hide`), a `rail` of icons, or it can't collapse (`none`) */
const BLOCK_LAYOUT__PANEL_COLLAPSIBLE__OPTIONS = [
  'hide',
  'rail',
  'none',
] as const;

/**
 * The header's look: `solid` (the page's surface, a line below), `transparent`, `frosted`
 * (translucent, blurring the page under it) or `elevated` (a shadow instead of the line)
 */
const BLOCK_LAYOUT__HEADER_VARIANT__OPTIONS = [
  'solid',
  'transparent',
  'frosted',
  'elevated',
] as const;

/**
 * The skeleton of a page or an app, on a grid: `__header` on top, `__navbar` at the inline start,
 * `__content` (the page; `__footer` at its end, or below everything) and `__aside` at the inline
 * end. The window scrolls; the header and the panels stick. Write the header first: the content
 * and the panels after it read its position (`~`).
 * Panels are also `__panel`, with a `__panel-content` inside; their state is `data-collapsed`
 * (`push`) and `data-open` (`overlay`).
 */
const BLOCK_LAYOUT__CLASS_NAME_CONFIG = {
  baseClass: 'ms-block-layout',
  classNameDefinitionByPropName: {
    // value-mapped (responsive)
    blLayNavBarMode: {
      modifier: 'navbar-mode',
      options: BLOCK_LAYOUT__PANEL_MODE__OPTIONS,
      responsive: 'class',
    },
    blLayAsideMode: {
      modifier: 'aside-mode',
      options: BLOCK_LAYOUT__PANEL_MODE__OPTIONS,
      responsive: 'class',
    },
    // value-mapped
    blLayNavBarCollapsible: {
      modifier: 'navbar-collapsible',
      options: BLOCK_LAYOUT__PANEL_COLLAPSIBLE__OPTIONS,
      defaultValue: 'hide',
    },
    blLayAsideCollapsible: {
      modifier: 'aside-collapsible',
      options: BLOCK_LAYOUT__PANEL_COLLAPSIBLE__OPTIONS,
      defaultValue: 'hide',
    },
    // boolean
    // the navbar runs the whole height, the header beside it (above the content only)
    blLayIsNavBarFullHeight: {
      modifier: 'navbar-full-height',
      options: [true, false],
    },
    // a layout inside another one's content: no viewport height of its own
    blLayIsNested: {
      modifier: 'nested',
      options: [true, false],
    },
  },
} as const satisfies ClassNameFromPropConfig;

/**
 * `ms-block-layout__header`: a row of the header's content, one `--ms-block-layout-header-height`
 * tall. `data-scrolled` (the page has scrolled) switches it to its `scrolled-variant`;
 * `data-hidden` slides a `hidden-on-scroll` header away.
 */
const BLOCK_LAYOUT_HEADER__CLASS_NAME_CONFIG = {
  baseClass: 'ms-block-layout__header',
  classNameDefinitionByPropName: {
    // value-mapped
    // `static` scrolls away · `sticky` stays on top · `fixed` stays on top, the page under it
    blLayPosition: {
      modifier: 'position',
      options: ['static', 'sticky', 'fixed'],
      defaultValue: 'sticky',
    },
    blLayVariant: {
      modifier: 'variant',
      options: BLOCK_LAYOUT__HEADER_VARIANT__OPTIONS,
      defaultValue: 'solid',
    },
    // the look once the page has scrolled (`data-scrolled`)
    blLayScrolledVariant: {
      modifier: 'scrolled-variant',
      options: BLOCK_LAYOUT__HEADER_VARIANT__OPTIONS,
    },
    // boolean
    // slides away while the page scrolls down, back as it scrolls up
    blLayIsHiddenOnScroll: {
      modifier: 'hidden-on-scroll',
      options: [true, false],
    },
  },
} as const satisfies ClassNameFromPropConfig;

export {
  BLOCK_LAYOUT__CLASS_NAME_CONFIG,
  BLOCK_LAYOUT__HEADER_VARIANT__OPTIONS,
  BLOCK_LAYOUT__PANEL_COLLAPSIBLE__OPTIONS,
  BLOCK_LAYOUT__PANEL_MODE__OPTIONS,
  BLOCK_LAYOUT_HEADER__CLASS_NAME_CONFIG,
};
