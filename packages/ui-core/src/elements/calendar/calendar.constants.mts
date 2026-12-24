import type { ClassNameFromPropConfig } from '../../utils/index.mjs';
// NOTE: the arrows of the header are buttons; their CSS goes first
import '../button/button.constants.mjs';
import '../control/control.constants.mjs';

/**
 * A month to choose a day or a range from: `.ms-calendar` > `__header` (`__title`, two icon buttons
 * with an `__arrow--start` / `__arrow--end`) and `table.__grid[role="grid"]` of `__weekday`s and
 * `__cell`s with a `button.__day` in each. `aria-selected` on a cell selects its day,
 * `data-range="start | middle | end"` draws the band, `data-outside` on a day tells it's of
 * another month, `aria-current="date"` marks today.
 */
const CALENDAR__CLASS_NAME_CONFIG = {
  baseClass: 'ms-calendar',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { CALENDAR__CLASS_NAME_CONFIG };
