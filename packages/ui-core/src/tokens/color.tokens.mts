/**
 * Color tokens — the single source for `styles/_generated.scss` and the TS color options.
 *
 * Tier 1: {PALETTE__TOKENS} literal colors (never used by elements directly)
 * Tier 2: {TONE__TOKENS} / {SCHEME__TOKENS} semantic intent per color scheme
 */
import {
  type ScaleRamp,
  type ScaleSource,
  generatePalette,
  generatePaletteStep,
} from '../theme/palette.mjs';

/**
 * The lightness ramp every generated scale shares (OKLCH L per step), so step N has about the same
 * contrast in every hue, and the share of each scale's peak chroma per step (low at the ends).
 *   500: the solids. White text on it has 4.5:1 in every hue
 *   475: the solids of violet, magenta and red, which need a hair more light for 3:1 on a dark card.
 *        Both schemes use it, so a color is the same one in the light and in the dark
 *   600: a solid one step deeper, for a light page (`THEME__PRESETS`)
 * The neutrals have a ramp of their own (`NEUTRAL_RAMP__TOKENS`).
 */
const SCALE_RAMP__TOKENS = {
  lightness: {
    25: 0.994,
    50: 0.98,
    75: 0.97,
    100: 0.955,
    200: 0.915,
    300: 0.855,
    400: 0.74,
    450: 0.665,
    475: 0.564,
    500: 0.546,
    600: 0.505,
    700: 0.46,
    800: 0.35,
    900: 0.27,
    950: 0.2,
  },
  chromaShare: {
    25: 0.05,
    50: 0.08,
    75: 0.12,
    100: 0.18,
    200: 0.34,
    300: 0.56,
    400: 0.85,
    450: 1,
    475: 1,
    500: 1,
    600: 0.94,
    700: 0.9,
    800: 0.7,
    900: 0.54,
    950: 0.4,
  },
} as const satisfies ScaleRamp;

/**
 * The neutral ramp: its steps are the surfaces, borders and text of both schemes, so they sit where
 * those roles need them, not on the hue ramp above. Its chroma grows toward the dark end, where the
 * eye sees less of it, so every step reads as the same gray with a trace of the brand's hue.
 *   light: raised white · page 50 · sunken 150 · fill 175 · borders 200 / 300 / 450 · text 900 / 600 / 500
 *   dark:  sunken 950 · page 900 · raised 850 · fill 800 · borders 750 / 700 / 475 · text 100 / 400 / 425
 * The dark page is a dark gray, not a black: there the hue shows, and a card has room to be lighter.
 * The light page is a soft gray, not a near-white: a white card stands out on it.
 * NOTE: checked at every hue, since a runtime theme's grays take its brand's (`createTheme()`). The
 * pairs 425 / 450 and 475 / 500 are one role each, in the dark and the light scheme: the same step
 * can't be 4.5:1 (or 3:1) on the quiet fill of both
 */
const NEUTRAL_RAMP__TOKENS = {
  lightness: {
    50: 0.975,
    100: 0.968,
    150: 0.959,
    175: 0.95,
    200: 0.917,
    300: 0.86,
    400: 0.74,
    425: 0.668,
    450: 0.627,
    475: 0.568,
    500: 0.528,
    600: 0.455,
    700: 0.382,
    750: 0.33,
    800: 0.292,
    850: 0.247,
    900: 0.21,
    950: 0.175,
  },
  // of the peak chroma (0.016 at the dark steps): 0.006 on a light page, enough to see the hue
  chromaShare: {
    50: 0.375,
    100: 0.25,
    150: 0.4125,
    175: 0.43125,
    200: 0.43125,
    300: 0.45,
    400: 0.6,
    425: 0.7,
    450: 0.7,
    475: 0.8,
    500: 0.8,
    600: 0.85,
    700: 0.95,
    750: 1,
    800: 1,
    850: 1,
    900: 1,
    950: 0.9,
  },
} as const satisfies ScaleRamp<number>;

/**
 * Generated scales (`{name}-{25…950}`), from a hue + peak chroma or from one exact color.
 * Generated in OKLCH and emitted as `rgb()` (the 2021 browser baseline has no `oklch()`).
 */
const NEUTRAL_SCALE__SOURCES = {
  // neutrals at the brand's hue (#8b14fd, 297.5°), with only a trace of it: they must read as gray
  // next to white and next to the brand
  gray: { hue: 297.5, chroma: 0.016 },
} as const satisfies Record<string, ScaleSource<never>>;

const SCALE__SOURCES = {
  // the `secondary` tone's ink: violet, but calmer than the brand, and tinted enough to stay apart
  // from the grays (`base`)
  ink: { hue: 297.5, chroma: 0.12 },
  // brand: #8b14fd exactly at step 500, its hue and chroma carried across the scale
  violet: { anchor: 'rgb(139 20 253)', step: 500 },
  // the `tertiary` tone: a magenta between the brand violet and the error red, apart from both
  // (and from every status color, so a tertiary badge never reads as a warning)
  magenta: { hue: 345, chroma: 0.22 },
} as const satisfies Record<string, ScaleSource>;

/**
 * The status hues: one color each, on the same ramp as the brand, so an error, a success and an
 * info of one variant weigh the same next to each other and next to the brand
 */
const STATUS__SOURCES = {
  red: { hue: 23, chroma: 0.2 },
  green: { hue: 153, chroma: 0.14 },
  blue: { hue: 258, chroma: 0.19 },
} as const satisfies Record<string, ScaleSource>;

const PALETTE__TOKENS = {
  white: 'rgb(255 255 255)',
  black: 'rgb(0 0 0)',
  ...generatePalette(NEUTRAL_SCALE__SOURCES, NEUTRAL_RAMP__TOKENS),
  ...generatePalette(SCALE__SOURCES, SCALE_RAMP__TOKENS),
  ...generatePaletteStep({ red: STATUS__SOURCES.red }, SCALE_RAMP__TOKENS, 475),
  ...generatePaletteStep(
    { green: STATUS__SOURCES.green, blue: STATUS__SOURCES.blue },
    SCALE_RAMP__TOKENS,
    500,
  ),
  // the one light solid: an amber only looks like a warning when it's bright, so it stands above
  // the ramp and takes dark text
  'amber-400': 'rgb(247 174 27)',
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
  // the brand, the one accent: the main action, links, selection and focus. #8f29ff in both
  // schemes: as deep as it can be and still stand out on a dark card
  primary: {
    light: { solid: 'violet-475', 'on-solid': 'white' },
    dark: { solid: 'violet-475', 'on-solid': 'white' },
  },
  // calm emphasis in the brand's family: deep ink on light, lavender on dark (it flips like the
  // neutrals, so its solid stands out on either page)
  secondary: {
    light: { solid: 'ink-700', 'on-solid': 'white' },
    dark: { solid: 'ink-300', 'on-solid': 'gray-900' },
  },
  // the highlight next to the brand, for human moments ("new", notes), never a second call to
  // action
  tertiary: {
    light: { solid: 'magenta-475', 'on-solid': 'white' },
    dark: { solid: 'magenta-475', 'on-solid': 'white' },
  },
  error: {
    light: { solid: 'red-475', 'on-solid': 'white' },
    dark: { solid: 'red-475', 'on-solid': 'white' },
  },
  info: {
    light: { solid: 'blue-500', 'on-solid': 'white' },
    dark: { solid: 'blue-500', 'on-solid': 'white' },
  },
  success: {
    light: { solid: 'green-500', 'on-solid': 'white' },
    dark: { solid: 'green-500', 'on-solid': 'white' },
  },
  // NOTE: amber is too light for light text (WCAG contrast), so it pairs with dark text
  warning: {
    light: { solid: 'amber-400', 'on-solid': 'gray-900' },
    dark: { solid: 'amber-400', 'on-solid': 'gray-900' },
  },
  // neutrals: text / accent stay equal to `solid` (no tinting toward white / black)
  base: {
    light: {
      solid: 'gray-900',
      'on-solid': 'white',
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
      'on-solid': 'white',
      text: 'gray-600',
      accent: 'gray-600',
    },
    dark: {
      solid: 'gray-400',
      'on-solid': 'gray-900',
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
      solid: 'gray-900',
      'on-solid': 'gray-50',
      text: 'gray-900',
      accent: 'gray-900',
      canvas: 'gray-100',
    },
  },
} as const satisfies Record<Tone, Record<ColorScheme, ToneDefinition>>;

/** Neutral semantic tokens that are not tone-shaped (page, text, borders, focus) */
const SCHEME__TOKENS = {
  // Backgrounds by elevation, named by role so they read the same in both schemes:
  // `sunken` (alternating sections, wells: segmented tracks), `default` (the page), `raised`
  // (cards, inputs, popovers, dialogs), and `fill` (a quiet fill on any of them: hover, table
  // stripes, inline code). Higher is lighter in both: a white card on a tinted page, a lighter
  // card on a dark one.
  light: {
    'bg-sunken': 'gray-150',
    // soft enough for a white card to stand on it with no more than a hairline around it
    'bg-default': 'gray-50',
    'bg-raised': 'white',
    'bg-fill': 'gray-175',
    'text-base': 'gray-900',
    'text-muted': 'gray-600',
    'text-subtle': 'gray-500',
    'text-disabled': 'gray-400',
    'text-inverse': 'gray-50',
    // hairlines: cards, table rows, separators
    'border-subtle': 'gray-200',
    // a line that has to be noticed: a plain button's edge
    'border-default': 'gray-300',
    // the edge of a field, a checkbox: 3:1 on every surface (WCAG 1.4.11), it's all that shows them
    'border-strong': 'gray-450',
    'focus-ring': 'violet-475',
  },
  dark: {
    'bg-sunken': 'gray-950',
    'bg-default': 'gray-900',
    'bg-raised': 'gray-850',
    'bg-fill': 'gray-800',
    'text-base': 'gray-100',
    'text-muted': 'gray-400',
    'text-subtle': 'gray-425',
    'text-disabled': 'gray-600',
    'text-inverse': 'gray-900',
    'border-subtle': 'gray-750',
    'border-default': 'gray-700',
    'border-strong': 'gray-475',
    // lighter than the brand, for 3:1 on every dark surface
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
   * so in dark mode a soft fill stays darker than the solid button it may hold. For a solid of the
   * built-in lightness: a lighter or darker one takes more or less of itself, to weigh the same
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
   * contrast: tints stay vivid instead of pastel (0: the hue is kept). In full for the hues
   * opposite yellow, less the nearer they are to it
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
    subtleAmount: 0.08,
    subtleHoverAmount: 0.14,
    tintTarget: 'black',
    // NOTE: darkened colors keep their hue: a darker yellow turned toward green would look muddy
    tintHueShift: 0,
    textContrast: 4.5, // WCAG AA, normal text
    accentContrast: 3, // WCAG large text and non-text contrast (borders, icons)
    transparentHoverAlpha: 0.06,
    // faint on its own: every elevation is two or three of them on top of each other
    shadowColor: 'rgb(15 13 20 / 6%)', // near black, with the grays' trace of violet
  },
  dark: {
    hoverTarget: 'white',
    hoverAmount: 0.85,
    subtleAmount: 0.2,
    subtleHoverAmount: 0.3,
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
  STATUS__SOURCES,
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
