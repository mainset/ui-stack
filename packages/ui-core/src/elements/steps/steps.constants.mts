import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * `ol.ms-steps` > `li.__item`s, each with `data-state` (`complete` · `current` · `upcoming`; the
 * current one also `aria-current="step"`): an `aria-hidden` `__marker` (the step's number, a
 * check once complete) and a `__label`. A line runs from each item to the next one, in the tone
 * once the step is complete (`ms-tone-*` re-colors it).
 */
const STEPS__CLASS_NAME_CONFIG = {
  baseClass: 'ms-steps',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

/** The states of a step, as `data-state` on its `li.ms-steps__item` */
type StepState = 'complete' | 'current' | 'upcoming';

export { STEPS__CLASS_NAME_CONFIG };
export type { StepState };
