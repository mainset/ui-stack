import { describe, expect, it } from 'vitest';

import { sliderProgress } from '../slider.constants.mjs';

describe('sliderProgress', () => {
  it('is the share of the range a value covers', () => {
    expect(sliderProgress(9, 2, 16)).toBe(0.5);
    expect(sliderProgress(25)).toBe(0.25);
  });

  it('clamps out-of-range values and survives an empty range', () => {
    expect(sliderProgress(-5, 0, 10)).toBe(0);
    expect(sliderProgress(50, 0, 10)).toBe(1);
    expect(sliderProgress(3, 4, 4)).toBe(0);
  });
});
