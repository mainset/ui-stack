import type { ClassNameFromPropConfig } from '../../utils/index.mjs';
// NOTE: its bar is a progress bar
import '../progress/progress.constants.mjs';

/**
 * An amount used against a limit (recipients this month, storage): `div.ms-usage-meter` with
 * `role="meter"` (`aria-valuenow` / `-min` / `-max` / `-valuetext`, named by its `__label`) holds a
 * `__label`, a `__value` ("1,234 / 5,000 recipients") and an `ms-progress` bar without a role of
 * its own, filled to `--ms-progress-value` in a tone (`ms-tone-warning` near the limit,
 * `ms-tone-error` at it). Without a limit it's the label and the amount only, with no role.
 */
const USAGE_METER__CLASS_NAME_CONFIG = {
  baseClass: 'ms-usage-meter',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { USAGE_METER__CLASS_NAME_CONFIG };
