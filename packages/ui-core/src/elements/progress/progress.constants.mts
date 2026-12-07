import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * A progress bar (`role="progressbar"` + `aria-valuenow` / `-min` / `-max`): `ms-progress` >
 * `__bar`, filled to `--ms-progress-value` (0–1, set inline) in the current tone.
 * `--indeterminate` (no `aria-valuenow`) runs a bar across instead.
 */
const PROGRESS__CLASS_NAME_CONFIG = {
  baseClass: 'ms-progress',
  classNameDefinitionByPropName: {
    // boolean
    prgIsIndeterminate: {
      modifier: 'indeterminate',
      options: [true, false],
    },
    // value-mapped
    prgSize: {
      modifier: 'size',
      options: ['sm', 'base', 'lg'],
      defaultValue: 'base',
    },
  },
} as const satisfies ClassNameFromPropConfig;

export { PROGRESS__CLASS_NAME_CONFIG };
