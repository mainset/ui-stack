import { SCALE_RAMP__TOKENS } from '../tokens/color.tokens.mjs';
import type { CreateThemeOptions } from './create-theme.mjs';
import { generateScale } from './palette.mjs';

/**
 * A brand of any hue on the built-in ramp, so they all contrast alike. Not as deep as the built-in
 * violet on a light page: an orange or a teal that dark turns into a brown or a gray.
 * `darkStep`: 475 for a hue from violet to red, which needs it for 3:1 on a dark card; with the
 * others, white text would lose its 4.5:1
 */
function brand(
  hue: number,
  chroma: number,
  darkStep: 475 | 500 = 500,
): CreateThemeOptions {
  const scale = generateScale({ hue, chroma }, SCALE_RAMP__TOKENS);

  return { tones: { primary: { light: scale[600], dark: scale[darkStep] } } };
}

/**
 * Ready themes for `createTheme()`, `applyTheme()` and `<MainSetProvider theme>`: a brand color
 * each, the grays follow it. `violet` is the built-in look. Start from one and change what you want:
 *
 * @example
 * createTheme(THEME__PRESETS.teal);
 * createTheme({ ...THEME__PRESETS.ink, light: { '--ms-border-radius-sm': '0' } });
 */
const THEME__PRESETS = {
  violet: {},
  // no hue at all: black on white, white on black
  ink: { tones: { primary: { light: '#18181b', dark: '#f4f4f5' } } },
  blue: brand(260, 0.2),
  teal: brand(190, 0.1),
  orange: brand(42, 0.17),
  rose: brand(8, 0.2, 475),
} as const satisfies Record<string, CreateThemeOptions>;

type ThemePreset = keyof typeof THEME__PRESETS;

export { THEME__PRESETS };
export type { ThemePreset };
