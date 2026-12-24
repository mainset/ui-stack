import { describe, expect, it } from 'vitest';

import {
  type ContrastPair,
  contrastPairs,
  passesWcag,
} from '../../../scripts/contrast-pairs.mjs';

const describePair = ({ scheme, label, on, wcag }: ContrastPair) =>
  `${scheme} ${label} on ${on}: ${wcag.toFixed(2)}`;

describe('built-in theme contrast (WCAG 2: 4.5 text, 3 UI)', () => {
  it('every text and UI color passes on every surface it sits on', () => {
    const failing = contrastPairs()
      .filter((pair) => !passesWcag(pair))
      .map(describePair);

    expect(failing).toEqual([]);
  });
});
