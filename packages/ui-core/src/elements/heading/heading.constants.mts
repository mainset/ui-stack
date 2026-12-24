import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * `ms-heading` on an `h1`–`h6`: the tag sets the default size of its level, `txtSize` overrides
 * it. Level (semantics) and size (looks) stay independent.
 */
const HEADING__CLASS_NAME_CONFIG = {
  baseClass: 'ms-heading',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

/**
 * The text size each heading level gets by default: an app's sizes (a 24px page title, 20px
 * sections, 16px panels). A site's larger headline asks for it: `txtSize="xxl"` or `"display-*"`.
 */
const HEADING_LEVEL__SIZES = {
  h1: 'xl',
  h2: 'lg',
  h3: 'base',
  h4: 'sm',
  h5: 'sm',
  h6: 'xs',
} as const;

type HeadingLevel = keyof typeof HEADING_LEVEL__SIZES;

export { HEADING__CLASS_NAME_CONFIG, HEADING_LEVEL__SIZES };
export type { HeadingLevel };
