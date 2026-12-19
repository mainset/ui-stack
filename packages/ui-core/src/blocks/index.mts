// Blocks: compositions with their structure already laid out (a page's skeleton…), built from
// elements. Their classes are `ms-block-*`, so they never clash with an element's.
export {
  BLOCK_LAYOUT__CLASS_NAME_CONFIG,
  BLOCK_LAYOUT__HEADER_VARIANT__OPTIONS,
  BLOCK_LAYOUT__PANEL_COLLAPSIBLE__OPTIONS,
  BLOCK_LAYOUT__PANEL_MODE__OPTIONS,
  BLOCK_LAYOUT_HEADER__CLASS_NAME_CONFIG,
} from './layout/index.mjs';
export type {
  BlockLayoutHeaderStyleProps,
  BlockLayoutHeaderVariant,
  BlockLayoutPanelCollapsible,
  BlockLayoutPanelMode,
  BlockLayoutStyleProps,
} from './layout/index.mjs';
