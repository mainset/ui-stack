import type { ClassNameFromPropConfig } from '../../utils/index.mjs';
// NOTE: a group is sized like a control and draws the look of the input inside it
import '../input/input.constants.mjs';

/**
 * One field frame around an `.ms-input` and what belongs to it: `.ms-control.ms-input-group` >
 * `__start` (an icon, a prefix), the input, `__frame` (draws the border, the fill and the focus
 * ring; it reads the state of the input before it), `__end` (a unit, a key, a small button).
 * A `__clear` button in `__end` shows while the input has a value.
 * `ingIsDisabled` (with `disabled` on the input) fades what surrounds the input too.
 */
const INPUT_GROUP__CLASS_NAME_CONFIG = {
  baseClass: 'ms-input-group',
  classNameDefinitionByPropName: {
    // boolean
    ingIsDisabled: {
      modifier: 'disabled',
      options: [true, false],
    },
  },
} as const satisfies ClassNameFromPropConfig;

export { INPUT_GROUP__CLASS_NAME_CONFIG };
