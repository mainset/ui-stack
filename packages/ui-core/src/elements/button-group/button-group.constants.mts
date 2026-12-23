import type { ClassNameFromPropConfig } from '../../utils/index.mjs';
// NOTE: its buttons first, so their edges here win over the ones of a button on its own
import '../button/button.constants.mjs';

/**
 * Buttons that belong together, joined in one frame with a hairline between them:
 * `div.ms-button-group[role="group"]` > `.ms-button`s. Also a split button: an action, and an icon
 * button that opens a menu of its variants.
 */
const BUTTON_GROUP__CLASS_NAME_CONFIG = {
  baseClass: 'ms-button-group',
  classNameDefinitionByPropName: {
    // boolean
    btgIsVertical: {
      modifier: 'vertical',
      options: [true, false],
    },
  },
} as const satisfies ClassNameFromPropConfig;

export { BUTTON_GROUP__CLASS_NAME_CONFIG };
