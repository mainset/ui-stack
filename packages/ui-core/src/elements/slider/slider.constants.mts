import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * A native range input (keyboard, touch and a11y for free) on a drawn track:
 * `span.ms-slider` (with `--ms-slider-progress`, 0…1) > `input.__input[type="range"]` +
 * `span.__track[aria-hidden]` > `span.__fill`. The fill grows from the inline start, so it
 * follows the `dir` of its section. The browser moves the thumb; the page sets the progress
 * (`(value - min) / (max - min)`) on input, e.g.
 * `input.addEventListener('input', () => slider.style.setProperty('--ms-slider-progress', …))`.
 */
const SLIDER__CLASS_NAME_CONFIG = {
  baseClass: 'ms-slider',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

/** `--ms-slider-progress` for a value: 0…1, clamped */
function sliderProgress(value: number, min = 0, max = 100): number {
  if (!(max > min)) return 0;

  return Math.min(1, Math.max(0, (value - min) / (max - min)));
}

export { SLIDER__CLASS_NAME_CONFIG, sliderProgress };
