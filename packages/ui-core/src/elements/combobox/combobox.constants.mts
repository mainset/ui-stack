import type { ClassNameFromPropConfig } from '../../utils/index.mjs';
// NOTE: a field with the height of a control, the chevron of a select, and a menu's popup
import '../control/control.constants.mjs';
import '../input/input.constants.mjs';
import '../menu/menu.constants.mjs';

/**
 * A field that picks from a list: `ms-select ms-combobox` > `__field` (a `ms-control`: `__values`
 * with the tags, the `__input` and the `__box`, which draws the field) and a `__popup`
 * (`ms-popover ms-menu`) with a `listbox`. It looks like `ms-input` in every state.
 */
const COMBOBOX__CLASS_NAME_CONFIG = {
  baseClass: 'ms-combobox',
  classNameDefinitionByPropName: {
    // boolean
    cmbIsMultiple: {
      modifier: 'multiple',
      options: [true, false],
    },
    cmbIsDisabled: {
      modifier: 'disabled',
      options: [true, false],
    },
  },
} as const satisfies ClassNameFromPropConfig;

export { COMBOBOX__CLASS_NAME_CONFIG };
