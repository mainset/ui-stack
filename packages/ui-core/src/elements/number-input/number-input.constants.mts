import type { ClassNameFromPropConfig } from '../../utils/index.mjs';
// NOTE: a number input is an input group with two step buttons at its end
import '../input-group/input-group.constants.mjs';

/**
 * A number typed as text (`role="spinbutton"`), with − / + buttons in the frame of an input
 * group: `.ms-input-group.ms-number-input` > the input, `__frame`, `__end` with two `__step`s.
 */
const NUMBER_INPUT__CLASS_NAME_CONFIG = {
  baseClass: 'ms-number-input',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { NUMBER_INPUT__CLASS_NAME_CONFIG };
