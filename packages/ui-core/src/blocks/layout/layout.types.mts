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
  blLayNavBarMode?: ResponsiveValue<BlockLayoutPanelMode> | null | undefined;
  blLayAsideMode?: ResponsiveValue<BlockLayoutPanelMode> | null | undefined;
  // value-mapped
  blLayNavBarCollapsible?: BlockLayoutPanelCollapsible | null | undefined;
  blLayAsideCollapsible?: BlockLayoutPanelCollapsible | null | undefined;
  // boolean
  blLayIsNavBarFullHeight?: boolean | null | undefined;
  blLayIsNested?: boolean | null | undefined;
}

interface BlockLayoutHeaderStyleProps {
  // value-mapped
  blLayPosition?: 'static' | 'sticky' | 'fixed' | null | undefined;
  blLayVariant?: BlockLayoutHeaderVariant | null | undefined;
  blLayScrolledVariant?: BlockLayoutHeaderVariant | null | undefined;
  // boolean
  blLayIsHiddenOnScroll?: boolean | null | undefined;
}

export type {
  BlockLayoutHeaderStyleProps,
  BlockLayoutHeaderVariant,
  BlockLayoutPanelCollapsible,
  BlockLayoutPanelMode,
  BlockLayoutStyleProps,
};
