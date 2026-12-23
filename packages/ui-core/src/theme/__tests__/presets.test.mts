import { describe, expect, it } from 'vitest';

import {
  COLOR_SCHEME__OPTIONS,
  type ColorScheme,
  PALETTE__TOKENS,
  type PaletteColor,
  SCALE_RAMP__TOKENS,
  SCHEME__TOKENS,
} from '../../tokens/color.tokens.mjs';
import { formatHex, oklchToSrgb } from '../color.mjs';
import type { CreateThemeOptions } from '../index.mjs';
import {
  THEME__PRESETS,
  contrastRatio,
  createTheme,
  createThemeTokens,
  parseColor,
} from '../index.mjs';

const SURFACES = ['bg-default', 'bg-raised', 'bg-fill', 'bg-sunken'] as const;

/** What a theme fails (WCAG 2: 4.5 text, 3 UI), on every surface of a scheme, its grays included */
function failingPairs(theme: CreateThemeOptions, scheme: ColorScheme) {
  const tokens = createThemeTokens(theme)[scheme];
  const gray = (name: PaletteColor) =>
    tokens[`--ms-palette-${name}`] ?? PALETTE__TOKENS[name];
  const primary = (role: string) => tokens[`--ms-color-primary-${role}`]!;
  const surfaces = SURFACES.map((name) => gray(SCHEME__TOKENS[scheme][name]));
  const [page, card] = surfaces as [string, string];

  const pairs: [string, string, string[], number][] = [
    ...(['text-base', 'text-muted', 'text-subtle'] as const).map(
      (name): [string, string, string[], number] => [
        name,
        gray(SCHEME__TOKENS[scheme][name]),
        surfaces,
        4.5,
      ],
    ),
    [
      'border-strong',
      gray(SCHEME__TOKENS[scheme]['border-strong']),
      surfaces,
      3,
    ],
    ['text', primary('text'), [...surfaces, primary('subtle')], 4.5],
    ['on-solid', primary('on-solid'), [primary('solid')], 4.5],
    ['solid', primary('solid'), [page, card], 3],
    ['accent', primary('accent'), [page, card], 3],
    ['focus ring', tokens['--ms-color-focus-ring']!, surfaces, 3],
  ];

  return pairs.flatMap(([label, color, backgrounds, minimum]) =>
    backgrounds
      .filter(
        (background) =>
          contrastRatio(parseColor(color)!, parseColor(background)!) < minimum,
      )
      .map((background) => `${scheme} ${label} ${color} on ${background}`),
  );
}

describe('THEME__PRESETS', () => {
  const { violet, ...presets } = THEME__PRESETS;

  it('violet is the built-in theme: nothing to write', () => {
    expect(createTheme(violet)).toBe('');
  });

  it.each(Object.entries(presets))(
    '%s has the contrast of the built-in theme, in both schemes',
    (_name, theme) => {
      expect(
        COLOR_SCHEME__OPTIONS.flatMap((scheme) => failingPairs(theme, scheme)),
      ).toEqual([]);
    },
  );
});

describe('the grays of a brand', () => {
  it('keep the contrast of the built-in ones at every hue', () => {
    const failing = Array.from({ length: 24 }, (_, index) => index * 15)
      .map((h) =>
        // As deep as the built-in solids: a hue needs one of the two on a dark card
        ([500, 475] as const).map((step) =>
          formatHex(
            oklchToSrgb({ l: SCALE_RAMP__TOKENS.lightness[step], c: 0.25, h }),
          ),
        ),
      )
      .flatMap(([deep, lifted]) => {
        const failingWith = (primary: string, scheme: ColorScheme) =>
          failingPairs({ tones: { primary } }, scheme);
        const inDark = failingWith(deep!, 'dark');

        return [
          ...failingWith(deep!, 'light'),
          ...(inDark.length ? failingWith(lifted!, 'dark') : []),
        ];
      });

    expect(failing).toEqual([]);
  });

  it("are the built-in ones for the built-in brand's color", () => {
    const { light, dark } = createThemeTokens({
      tones: { primary: { light: '#7d08e6', dark: '#8f29ff' } },
    });

    for (const [name, value] of Object.entries(PALETTE__TOKENS)) {
      if (!name.startsWith('gray-')) continue;
      expect(light[`--ms-palette-${name}`]).toBe(value);
      expect(dark[`--ms-palette-${name}`]).toBe(value);
    }
  });

  it('take a trace of its hue, and none from a gray one', () => {
    const page = (primary: string) =>
      parseColor(
        createThemeTokens({ tones: { primary } }).dark[
          '--ms-palette-gray-900'
        ]!,
      )!;

    const teal = page('#0f766e');
    expect(teal.g).toBeGreaterThan(teal.r);
    const { r, g, b } = page('#808080');
    expect([g, b]).toEqual([r, r]);
  });

  it('stay out of a theme without a primary color', () => {
    expect(createTheme({ tones: { error: '#be123c' } })).not.toContain(
      '--ms-palette-gray',
    );
  });
});
