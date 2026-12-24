import {
  type ColorScheme,
  PALETTE__TOKENS,
  type PaletteColor,
  SCALE_RAMP__TOKENS,
  SCHEME__TOKENS,
  TONE_DERIVATION__TOKENS,
  type ToneRole,
} from '../tokens/color.tokens.mjs';
import {
  type RgbaColor,
  contrastRatio,
  formatHex,
  mixOklab,
  oklchToSrgb,
  parseColorOrThrow,
  toOklch,
} from './color.mjs';

const paletteColor = (name: PaletteColor): RgbaColor =>
  parseColorOrThrow(PALETTE__TOKENS[name], `palette color ${name}`);

const LIGHT_ON_SOLID = paletteColor('white');
const DARK_ON_SOLID = paletteColor('gray-900');

/**
 * The built-in page background of a scheme: `subtle` roles are mixed against it (so a soft fill
 * stays darker than the solid it pairs with in dark mode), and `accent` keeps 3:1 on it
 */
const defaultCanvas = (scheme: ColorScheme) =>
  paletteColor(SCHEME__TOKENS[scheme]['bg-default']);

/** The scheme's least contrasting surface (`bg-fill`), which `text` is checked on */
const defaultContrastSurface = (scheme: ColorScheme) =>
  paletteColor(SCHEME__TOKENS[scheme]['bg-fill']);

/** The scheme's card / panel background (`bg-raised`), which `accent` is checked on */
const defaultSurface = (scheme: ColorScheme) =>
  paletteColor(SCHEME__TOKENS[scheme]['bg-raised']);

// OKLCH hue of yellow: lightened tints lean toward it
const LIGHT_HUE = 110;

/** As shipped: rounded to `#rrggbb`, so a contrast check sees the color the CSS will have */
const rounded = (color: RgbaColor) => parseColorOrThrow(formatHex(color));

// Halvings of the search: 2^-16 of a mix is far below one 8-bit channel step
const CONTRAST_SEARCH__STEPS = 16;

/**
 * `color` lightened (or darkened) toward `target`'s lightness just enough for `minContrast` on every
 * one of `surfaces`; `color` itself when it already has it. Chroma stays (it only drops where sRGB
 * can't hold it), so a brand violet lifted for a dark page is still vivid, not a pastel mixed with
 * white. `hueShift` (degrees per unit of lightness gained) turns a lightened color toward yellow,
 * as painters and palette designers do: a violet leans to magenta, a blue to azure, and keeps more
 * chroma than sRGB allows at its own hue.
 */
type ContrastGoal = {
  surfaces: readonly RgbaColor[];
  minContrast: number;
  hueShift?: number;
};

function reachContrast(
  color: RgbaColor,
  target: RgbaColor,
  { surfaces, minContrast, hueShift = 0 }: ContrastGoal,
): RgbaColor {
  const passes = (candidate: RgbaColor) =>
    surfaces.every(
      (surface) => contrastRatio(candidate, surface) >= minContrast,
    );
  if (passes(rounded(color))) return color;

  const from = toOklch(color);
  const targetLightness = toOklch(target).l;
  // the shortest way round to yellow, and how far it is
  const toLightHue = ((LIGHT_HUE - from.h + 540) % 360) - 180;
  const atShare = (share: number) => {
    const lightness = from.l * share + targetLightness * (1 - share);
    // NOTE: scaled by the distance to yellow: a violet takes the whole turn, a red less than half
    // of it, which keeps a lightened error red instead of orange
    const turn =
      hueShift * Math.max(0, lightness - from.l) * (Math.abs(toLightHue) / 180);

    return oklchToSrgb({
      ...from,
      l: lightness,
      h: from.h + Math.sign(toLightHue) * turn,
    });
  };

  // NOTE: contrast grows steadily as the lightness moves toward `target` (white on dark, black on light)
  let low = 0; // share of `color`'s lightness known to pass (all `target`'s)
  let high = 1; // share known to fail
  for (let step = 0; step < CONTRAST_SEARCH__STEPS; step += 1) {
    const share = (low + high) / 2;
    if (passes(rounded(atShare(share)))) low = share;
    else high = share;
  }

  return atShare(low);
}

/** Light text on `solid` (`white`), unless dark text (`gray-900`) has more WCAG contrast */
function pickOnSolid(solid: RgbaColor): RgbaColor {
  return contrastRatio(solid, LIGHT_ON_SOLID) >=
    contrastRatio(solid, DARK_ON_SOLID)
    ? LIGHT_ON_SOLID
    : DARK_ON_SOLID;
}

// The lightness the `subtle` amounts are tuned for: the one the built-in solids share
const REFERENCE_SOLID_LIGHTNESS = SCALE_RAMP__TOKENS.lightness[500];
const MAX_SUBTLE_SHARE = 0.4;
const NEAR_BLACK_LIGHTNESS = 0.3;

/**
 * How much of `solid` a soft fill takes on `canvas`, so soft fills of every tone weigh the same: a
 * bright amber needs more of itself than a violet to tint a white page, a near-black much less.
 */
function balancedAmount(solid: RgbaColor, amount: number, canvas: RgbaColor) {
  const canvasLightness = toOklch(canvas).l;
  const reach = Math.abs(canvasLightness - toOklch(solid).l);
  if (reach === 0) return MAX_SUBTLE_SHARE;

  const referenceReach = Math.abs(canvasLightness - REFERENCE_SOLID_LIGHTNESS);

  return Math.min(MAX_SUBTLE_SHARE, (amount * referenceReach) / reach);
}

type DeriveToneRolesInput = {
  solid: RgbaColor;
  /** default: the better-contrast of `white` / `gray-900` */
  onSolid?: RgbaColor;
  /** explicit roles skip derivation (neutral tones keep text / accent = solid) */
  text?: RgbaColor;
  accent?: RgbaColor;
  /**
   * the page `subtle` roles are mixed against and `accent` must contrast with; default: the
   * scheme's built-in `bg-default`
   */
  canvas?: RgbaColor;
  /** the surface `text` must contrast with; default: the scheme's built-in `bg-fill` */
  contrastSurface?: RgbaColor;
  /** the card background `accent` must contrast with (with `canvas`); default: `bg-raised` */
  surface?: RgbaColor;
};

/**
 * Every tone role for one scheme, as `#rrggbb` (`TONE_DERIVATION__TOKENS` holds the recipe).
 * The single implementation behind the shipped CSS (codegen) and `createTheme()` (runtime).
 */
function deriveToneRoles(
  scheme: ColorScheme,
  {
    solid,
    onSolid = pickOnSolid(solid),
    text,
    accent,
    canvas = defaultCanvas(scheme),
    contrastSurface = defaultContrastSurface(scheme),
    surface = defaultSurface(scheme),
  }: DeriveToneRolesInput,
): Record<ToneRole, string> {
  const derive = TONE_DERIVATION__TOKENS[scheme];
  // NOTE: by the canvas, not the scheme: a tone on a dark band of a light page (`inverse`) needs the
  // dark scheme's amounts to show
  const softDerive =
    TONE_DERIVATION__TOKENS[toOklch(canvas).l < 0.5 ? 'dark' : 'light'];
  const soft = (amount: number) =>
    mixOklab(solid, balancedAmount(solid, amount, canvas), canvas);
  const subtle = soft(softDerive.subtleAmount);
  // NOTE: tinted text sits on any quiet fill: the scheme's (`bg-fill`: table stripes, menus) and
  // the tone's own (a soft badge / alert). The accent (borders, focus, display text) sits on the
  // page and on cards, so the brand color itself is kept wherever it has 3:1 there.
  const textSurfaces = [contrastSurface, rounded(subtle)];
  const accentSurfaces = [canvas, surface];
  const tint = (
    explicit: RgbaColor | undefined,
    surfaces: RgbaColor[],
    minContrast: number,
  ) =>
    formatHex(
      explicit ??
        reachContrast(solid, paletteColor(derive.tintTarget), {
          surfaces,
          minContrast,
          hueShift: derive.tintHueShift,
        }),
    );

  // NOTE: a near-black solid (`base` in light) can't get visibly darker, so it lightens on hover
  const hoverTarget: PaletteColor =
    toOklch(solid).l < NEAR_BLACK_LIGHTNESS ? 'white' : derive.hoverTarget;

  return {
    solid: formatHex(solid),
    'solid-hover': formatHex(
      mixOklab(solid, derive.hoverAmount, paletteColor(hoverTarget)),
    ),
    'on-solid': formatHex(onSolid),
    subtle: formatHex(subtle),
    'subtle-hover': formatHex(soft(softDerive.subtleHoverAmount)),
    text: tint(text, textSurfaces, derive.textContrast),
    accent: tint(accent, accentSurfaces, derive.accentContrast),
  };
}

/** `transparent` tone hover: the scheme's text color at a low alpha */
function deriveTransparentHover(scheme: ColorScheme, textBase: RgbaColor) {
  return formatHex({
    ...textBase,
    alpha: TONE_DERIVATION__TOKENS[scheme].transparentHoverAlpha,
  });
}

export {
  defaultCanvas,
  defaultContrastSurface,
  defaultSurface,
  deriveToneRoles,
  deriveTransparentHover,
  paletteColor,
  pickOnSolid,
  reachContrast,
};
export type { DeriveToneRolesInput };
