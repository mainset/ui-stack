/**
 * Color tokens — the single source for `styles/_generated.scss` and the TS color options.
 *
 * Tier 1: {PALETTE__TOKENS} literal colors (never used by elements directly)
 * Tier 2: {TONE__TOKENS} / {SCHEME__TOKENS} semantic intent per color scheme
 */
import {
  type ScaleRamp,
  type ScaleSource,
  type ScaleStep,
  generatePalette,
} from '../theme/palette.mjs';

/**
 * The lightness ramp every generated scale shares (OKLCH L per step), so step N has about the same
 * contrast in every hue, and the share of each scale's peak chroma per step (low at the ends).
 * The neutrals have a ramp of their own (`NEUTRAL_RAMP__TOKENS`).
 */
const SCALE_RAMP__TOKENS = {
  lightness: {
    25: 0.994,
    50: 0.985,
    75: 0.975,
    100: 0.967,
    200: 0.928,
    300: 0.872,
    400: 0.714,
    450: 0.655,
    500: 0.551,
    600: 0.446,
    700: 0.373,
    800: 0.278,
    900: 0.195,
    950: 0.17,
  },
  chromaShare: {
    25: 0.2,
    50: 0.27,
    75: 0.32,
    100: 0.36,
    200: 0.55,
    300: 0.73,
    400: 0.91,
    450: 1,
    500: 1,
    600: 1,
    700: 0.91,
    800: 0.82,
    900: 0.64,
    950: 0.6,
  },
} as const satisfies ScaleRamp;

/**
 * The neutral ramp: its steps are the surfaces, borders and text of both schemes, so they sit where
 * those roles need them, not on the hue ramp above. Its chroma grows toward the dark end: a page
 * and its cards in the dark are a deep violet-ink (`950` #110e18, `900` #231e2d), never a dull
 * gray, while the light surfaces keep only a hint of the hue.
 *   light: page 50 · raised 100 · sunken 150 · fill / subtle border 200 · border 300 · text 900 / 600 / 500
 *   dark:  sunken 975 · page 950 · raised 900 · fill / subtle border 800 · border 700 · text 100 / 400 / 450
 * Two steps of its own, for `sunken` (alternating sections, wells): `150` and `975`.
 * NOTE: 450 and 500 are where the subtle text keeps 4.5:1 on the fill of each scheme
 */
const NEUTRAL_RAMP__TOKENS = {
  lightness: {
    25: 0.995,
    50: 0.988,
    75: 0.978,
    100: 0.958,
    150: 0.932,
    200: 0.9,
    300: 0.85,
    400: 0.74,
    450: 0.71,
    500: 0.49,
    600: 0.44,
    700: 0.39,
    800: 0.335,
    900: 0.248,
    950: 0.174,
    975: 0.118,
  },
  // of the peak chroma (0.029 at `900`): 0.003 at the lightest step, 0.021 at the darkest
  chromaShare: {
    25: 0.1,
    50: 0.14,
    75: 0.17,
    100: 0.24,
    150: 0.28,
    200: 0.36,
    300: 0.41,
    400: 0.52,
    450: 0.55,
    500: 0.6,
    600: 0.66,
    700: 0.83,
    800: 0.92,
    900: 1,
    950: 0.72,
    975: 0.62,
  },
} as const satisfies ScaleRamp<ScaleStep | 150 | 975>;

/**
 * Generated scales (`{name}-{25…950}`), from a hue + peak chroma or from one exact color.
 * Generated in OKLCH and emitted as `rgb()` (the 2021 browser baseline has no `oklch()`).
 */
const NEUTRAL_SCALE__SOURCES = {
  // neutrals: violet-tinted grays at the brand's hue (#8b14fd, 297.5°), on the neutral ramp
  gray: { hue: 297.5, chroma: 0.029 },
} as const satisfies Record<string, ScaleSource>;

const SCALE__SOURCES = {
  // the `secondary` tone's ink: violet, but calmer than the brand, and tinted enough to stay apart
  // from the violet-ink grays (`base`)
  ink: { hue: 300, chroma: 0.13 },
  // brand: #8b14fd exactly at step 500, its hue and chroma carried across the scale
  violet: { anchor: 'rgb(139 20 253)', step: 500 },
  // the `tertiary` tone: a magenta between the brand violet and the error red, apart from both
  // (and from every status color, so a tertiary badge never reads as a warning)
  magenta: { hue: 345, chroma: 0.26 },
} as const satisfies Record<string, ScaleSource>;

const PALETTE__TOKENS = {
  white: 'rgb(255 255 255)',
  black: 'rgb(0 0 0)',
  ...generatePalette(NEUTRAL_SCALE__SOURCES, NEUTRAL_RAMP__TOKENS),
  ...generatePalette(SCALE__SOURCES, SCALE_RAMP__TOKENS),
  // feedback (hand-picked for now; to be regenerated with on-solid contrast in mind)
  'red-600': 'rgb(215 34 38)',
  'blue-600': 'rgb(37 99 235)',
  'green-600': 'rgb(22 163 74)',
  'yellow-500': 'rgb(234 179 8)',
};

type PaletteColor = keyof typeof PALETTE__TOKENS;

const COLOR_SCHEME__OPTIONS = ['light', 'dark'] as const;
type ColorScheme = (typeof COLOR_SCHEME__OPTIONS)[number];

const TONE__OPTIONS = [
  // semantic
  'primary',
  'secondary',
  'tertiary',
  // contextual
  'error',
  'info',
  'success',
  'warning',
  // neutral
  'base',
  'muted',
  'inverse',
] as const;
type Tone = (typeof TONE__OPTIONS)[number];

/**
 * Only `solid` + `on-solid` are required; `subtle`, `hover`, `text`, `accent` are derived in `oklab`
 * by `deriveToneRoles()` (src/theme), at build time (codegen) and at runtime (`createTheme()`),
 * unless declared explicitly (e.g. neutrals keep text = solid).
 */
type ToneDefinition = {
  solid: PaletteColor;
  'on-solid': PaletteColor;
  text?: PaletteColor;
  accent?: PaletteColor;
  /** the surface the tone sits on, which its `subtle` roles are mixed against; default: the page */
  canvas?: PaletteColor;
};

const TONE__TOKENS = {
  // the brand: #8b14fd, the one accent (calls to action)
  primary: {
    light: { solid: 'violet-500', 'on-solid': 'gray-50' },
    dark: { solid: 'violet-500', 'on-solid': 'gray-50' },
  },
  // calm emphasis in the brand's family: deep ink on light, lavender on dark (it flips like the
  // neutrals, so its solid stands out on either page)
  secondary: {
    light: { solid: 'ink-700', 'on-solid': 'gray-50' },
    dark: { solid: 'ink-300', 'on-solid': 'gray-900' },
  },
  // the highlight next to the brand, for human moments ("new", notes), never a second call to
  // action
  tertiary: {
    light: { solid: 'magenta-500', 'on-solid': 'gray-50' },
    dark: { solid: 'magenta-500', 'on-solid': 'gray-50' },
  },
  error: {
    light: { solid: 'red-600', 'on-solid': 'gray-50' },
    dark: { solid: 'red-600', 'on-solid': 'gray-50' },
  },
  info: {
    light: { solid: 'blue-600', 'on-solid': 'gray-50' },
    dark: { solid: 'blue-600', 'on-solid': 'gray-50' },
  },
  success: {
    light: { solid: 'green-600', 'on-solid': 'gray-50' },
    dark: { solid: 'green-600', 'on-solid': 'gray-50' },
  },
  // NOTE: yellow is too light for light text (WCAG contrast), so it pairs with dark text
  warning: {
    light: { solid: 'yellow-500', 'on-solid': 'gray-900' },
    dark: { solid: 'yellow-500', 'on-solid': 'gray-900' },
  },
  // neutrals: text / accent stay equal to `solid` (no tinting toward white / black)
  base: {
    light: {
      solid: 'gray-900',
      'on-solid': 'gray-50',
      text: 'gray-900',
      accent: 'gray-900',
    },
    dark: {
      solid: 'gray-100',
      'on-solid': 'gray-900',
      text: 'gray-100',
      accent: 'gray-100',
    },
  },
  muted: {
    light: {
      solid: 'gray-600',
      'on-solid': 'gray-50',
      text: 'gray-600',
      accent: 'gray-600',
    },
    dark: {
      solid: 'gray-400',
      'on-solid': 'gray-950',
      text: 'gray-400',
      accent: 'gray-400',
    },
  },
  // content on a `base` band (the page color on the text color): its soft fill is mixed against
  // that band, so its text reads on it
  inverse: {
    light: {
      solid: 'gray-50',
      'on-solid': 'gray-900',
      text: 'gray-50',
      accent: 'gray-50',
      canvas: 'gray-900',
    },
    dark: {
      solid: 'gray-950',
      'on-solid': 'gray-50',
      text: 'gray-950',
      accent: 'gray-950',
      canvas: 'gray-100',
    },
  },
} as const satisfies Record<Tone, Record<ColorScheme, ToneDefinition>>;

/** Neutral semantic tokens that are not tone-shaped (page, text, borders, focus) */
const SCHEME__TOKENS = {
  // Backgrounds by elevation, named by role so they read the same in both schemes:
  // `sunken` (alternating sections, wells: segmented tracks), `default` (the page), `raised`
  // (cards, popovers, dialogs), and `fill` (a quiet fill on any of them: hover, table stripes,
  // inline code)
  // Both schemes step the same way: each surface above the page moves toward mid-gray (darker in
  // light, lighter in dark), so a card reads as one step off the page in either.
  light: {
    // alternating sections, a well (a segmented control's track): darker than the page in both
    // schemes, by about the same visible step (light 1.18:1, dark 1.07:1)
    'bg-sunken': 'gray-150',
    // near-white, never pure #fff: cards, inputs and popovers sit a shade darker
    'bg-default': 'gray-50',
    'bg-raised': 'gray-100',
    'bg-fill': 'gray-200',
    // the dark scheme's card color: the same violet-ink
    'text-base': 'gray-900',
    'text-muted': 'gray-600',
    'text-subtle': 'gray-500',
    'text-disabled': 'gray-400',
    'text-inverse': 'gray-50',
    'border-subtle': 'gray-200',
    'border-default': 'gray-300',
    'border-strong': 'gray-500',
    'focus-ring': 'violet-500',
  },
  dark: {
    'bg-sunken': 'gray-975',
    'bg-default': 'gray-950',
    'bg-raised': 'gray-900',
    'bg-fill': 'gray-800',
    'text-base': 'gray-100',
    'text-muted': 'gray-400',
    'text-subtle': 'gray-450',
    'text-disabled': 'gray-600',
    'text-inverse': 'gray-900',
    'border-subtle': 'gray-800',
    'border-default': 'gray-700',
    // 3:1 on the fill too (a checkbox in a highlighted row)
    'border-strong': 'gray-450',
    // the brand at the most chroma of the scale (450), with 3:1 on every dark surface
    'focus-ring': 'violet-450',
  },
} as const satisfies Record<ColorScheme, Record<string, PaletteColor>>;

/** The 7 roles every tone provides as `--ms-color-{tone}-{role}` (and `--ms-tone-{role}`) */
const TONE_ROLE__OPTIONS = [
  'solid',
  'solid-hover',
  'on-solid',
  'subtle',
  'subtle-hover',
  'text',
  'accent',
] as const;
type ToneRole = (typeof TONE_ROLE__OPTIONS)[number];

type ToneDerivation = {
  /** `solid-hover` = `hoverAmount` of `solid` mixed with `hoverTarget` */
  hoverTarget: PaletteColor;
  hoverAmount: number;
  /**
   * `subtle` / `subtle-hover` = this amount of `solid` mixed with the page canvas (`bg-default`),
   * so in dark mode a soft fill stays darker than the solid button it may hold
   */
  subtleAmount: number;
  subtleHoverAmount: number;
  /**
   * `text` / `accent` = `solid` with its OKLCH lightness moved toward `tintTarget`'s (hue and chroma
   * kept) just enough for this WCAG contrast on the scheme's `bg-fill` (its least contrasting surface) and on the tone's
   * own `subtle` fill. A `solid` that already has it stays itself, so a brand color is only tinted
   * where contrast needs it.
   */
  tintTarget: PaletteColor;
  /**
   * Degrees of hue per unit of OKLCH lightness gained, toward yellow, as a color is lightened for
   * contrast: tints stay vivid instead of pastel (0: the hue is kept)
   */
  tintHueShift: number;
  textContrast: number;
  accentContrast: number;
  /** `transparent` tone: a hint of the text color on hover */
  transparentHoverAlpha: number;
  shadowColor: string;
};

/**
 * How derived tone roles are mixed (in `oklab`), per color scheme. Amounts are 0..1 of `solid`;
 * contrasts are WCAG ratios.
 * Shared by the build (codegen) and the runtime (`createTheme()`), so both always agree.
 */
const TONE_DERIVATION__TOKENS = {
  light: {
    hoverTarget: 'black',
    hoverAmount: 0.85,
    subtleAmount: 0.12,
    subtleHoverAmount: 0.2,
    tintTarget: 'black',
    // NOTE: darkened colors keep their hue: a darker yellow turned toward green would look muddy
    tintHueShift: 0,
    textContrast: 4.5, // WCAG AA, normal text
    accentContrast: 3, // WCAG large text and non-text contrast (borders, icons)
    transparentHoverAlpha: 0.1,
    shadowColor: 'rgb(8 7 6 / 10%)', // gray-950
  },
  dark: {
    hoverTarget: 'white',
    hoverAmount: 0.85,
    subtleAmount: 0.18,
    subtleHoverAmount: 0.28,
    // lighter (toward white's lightness), so tinted text / borders keep contrast on dark surfaces
    tintTarget: 'white',
    // the brand violet's text: #b668ff (the main landing's #b05cff), not a washed-out #a572ff
    tintHueShift: 60,
    textContrast: 4.5,
    accentContrast: 3,
    transparentHoverAlpha: 0.1,
    shadowColor: 'rgb(0 0 0 / 50%)',
  },
} as const satisfies Record<ColorScheme, ToneDerivation>;

export {
  COLOR_SCHEME__OPTIONS,
  PALETTE__TOKENS,
  NEUTRAL_RAMP__TOKENS,
  NEUTRAL_SCALE__SOURCES,
  SCALE__SOURCES,
  SCALE_RAMP__TOKENS,
  SCHEME__TOKENS,
  TONE__OPTIONS,
  TONE__TOKENS,
  TONE_DERIVATION__TOKENS,
  TONE_ROLE__OPTIONS,
};
export type {
  ColorScheme,
  PaletteColor,
  Tone,
  ToneDefinition,
  ToneDerivation,
  ToneRole,
};
