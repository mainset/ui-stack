import type { ClassNameFromPropConfig } from '../../utils/index.mjs';
// NOTE: the field is an input group, the panel a popover with a calendar
import '../calendar/calendar.constants.mjs';
import '../input-group/input-group.constants.mjs';
import '../popover/popover.constants.mjs';

/**
 * The panel a date field opens: `.ms-popover.ms-date-picker` > `__presets` (`__preset` buttons, the
 * current one with `aria-pressed="true"`) and an `ms-calendar`. The field itself is an
 * `ms-input-group` with a calendar button at its end.
 */
const DATE_PICKER__CLASS_NAME_CONFIG = {
  baseClass: 'ms-date-picker',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { DATE_PICKER__CLASS_NAME_CONFIG };
