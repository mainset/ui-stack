import type { ResponsiveValue } from '../../elements/elements.types.mjs';
import type {
  BLOCK_LAYOUT__HEADER_VARIANT__OPTIONS,
  BLOCK_LAYOUT__PANEL_COLLAPSIBLE__OPTIONS,
  BLOCK_LAYOUT__PANEL_MODE__OPTIONS,
} from './layout.constants.mjs';

type BlockLayoutPanelMode = (typeof BLOCK_LAYOUT__PANEL_MODE__OPTIONS)[number];
type BlockLayoutPanelCollapsible =
  (typeof BLOCK_LAYOUT__PANEL_COLLAPSIBLE__OPTIONS)[number];
type BlockLayoutHeaderVariant =
  (typeof BLOCK_LAYOUT__HEADER_VARIANT__OPTIONS)[number];

interface BlockLayoutStyleProps {
  // value-mapped (responsive)
  blLayNavBarMode?: ResponsiveValue<BlockLayoutPanelMode> | null;
  blLayAsideMode?: ResponsiveValue<BlockLayoutPanelMode> | null;
  // value-mapped
  blLayNavBarCollapsible?: BlockLayoutPanelCollapsible | null;
  blLayAsideCollapsible?: BlockLayoutPanelCollapsible | null;
  // boolean
  blLayIsNavBarFullHeight?: boolean | null;
  blLayIsNested?: boolean | null;
}

interface BlockLayoutHeaderStyleProps {
  // value-mapped
  blLayPosition?: 'static' | 'sticky' | 'fixed' | null;
  blLayVariant?: BlockLayoutHeaderVariant | null;
  blLayScrolledVariant?: BlockLayoutHeaderVariant | null;
  // boolean
  blLayIsHiddenOnScroll?: boolean | null;
}

export type {
  BlockLayoutHeaderStyleProps,
  BlockLayoutHeaderVariant,
  BlockLayoutPanelCollapsible,
  BlockLayoutPanelMode,
  BlockLayoutStyleProps,
};
