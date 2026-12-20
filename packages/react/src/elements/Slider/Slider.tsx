import {
  SLIDER__CLASS_NAME_CONFIG,
  cnx,
  sliderProgress,
} from '@mainset/ui-core';
import React from 'react';

const { baseClass: SLIDER } = SLIDER__CLASS_NAME_CONFIG;

type SliderProps = Omit<
  React.ComponentPropsWithRef<'input'>,
  'type' | 'value' | 'defaultValue' | 'min' | 'max'
> & {
  /** The current value (controlled): the fill follows it; pair it with `onChange` */
  value: number;
  /** @default 0 */
  min?: number | undefined;
  /** @default 100 */
  max?: number | undefined;
};

/**
 * A native range input (keyboard, touch and assistive tech for free) on a track filled in the
 * current tone, from the inline start (it follows the `dir` of its section). Controlled: the
 * value lives with you, the fill is drawn from it. Name it with `aria-label` / `aria-labelledby`
 * or a `<label htmlFor>`. `className` / `ref` go on the `<input>`.
 *
 * @example
 * <Slider aria-label="Corner radius" min={2} max={16} value={radius}
 *   onChange={(event) => setRadius(event.target.valueAsNumber)} />
 */
function Slider({
  value,
  min = 0,
  max = 100,
  className,
  ...props
}: SliderProps) {
  return (
    <span
      className={SLIDER}
      style={
        {
          '--ms-slider-progress': sliderProgress(value, min, max),
        } as React.CSSProperties
      }
    >
      <input
        type="range"
        className={cnx(className, `${SLIDER}__input`)}
        value={value}
        min={min}
        max={max}
        {...props}
      />
      <span className={`${SLIDER}__track`} aria-hidden="true">
        <span className={`${SLIDER}__fill`} />
      </span>
    </span>
  );
}

export { Slider };
export type { SliderProps };
