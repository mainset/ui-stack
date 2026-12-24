import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * A secret shown on request: `div.ms-secret-value` with `data-state` (`hidden` · `revealing` ·
 * `revealed`) holds a `__value` box (a fixed-length `__mask` while hidden, the value as text once
 * revealed). When it hides by itself, a `__timer` tells the time left, and a bar along the box's
 * bottom edge runs out over `--ms-secret-value-duration` on the root (`ms-tone-*` re-colors it). Never put the value in an attribute (a `title`, a
 * `data-*`, an input's `value`): it belongs in the text only, and only while revealed.
 */
const SECRET_VALUE__CLASS_NAME_CONFIG = {
  baseClass: 'ms-secret-value',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

/** The states of a secret value, as `data-state` on `div.ms-secret-value` */
type SecretValueState = 'hidden' | 'revealing' | 'revealed';

export { SECRET_VALUE__CLASS_NAME_CONFIG };
export type { SecretValueState };
