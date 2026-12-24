import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * A column with a logo and a card, for signing in or up: `__logo`, then an `ms-card` with the title,
 * the `__providers` (a button each), a `__divider` ("or") and the form.
 */
const BLOCK_SIGN_IN__CLASS_NAME_CONFIG = {
  baseClass: 'ms-block-sign-in',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { BLOCK_SIGN_IN__CLASS_NAME_CONFIG };
