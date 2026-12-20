import {
  type ColorScheme,
  PALETTE__TOKENS,
  type PaletteColor,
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

const LIGHT_ON_SOLID = paletteColor('gray-50');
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
  hueShift?: number | undefined;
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
  // the shortest way round to yellow, and how far it is (the shift never passes it)
  const toLightHue = ((LIGHT_HUE - from.h + 540) % 360) - 180;
  const atShare = (share: number) => {
    const lightness = from.l * share + targetLightness * (1 - share);
    const turn = Math.min(
      Math.abs(toLightHue),
      hueShift * Math.max(0, lightness - from.l),
    );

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

/** Light text on `solid` (`gray-50`), unless dark text (`gray-900`) has more WCAG contrast */
function pickOnSolid(solid: RgbaColor): RgbaColor {
  return contrastRatio(solid, LIGHT_ON_SOLID) >=
    contrastRatio(solid, DARK_ON_SOLID)
    ? LIGHT_ON_SOLID
    : DARK_ON_SOLID;
}

type DeriveToneRolesInput = {
  solid: RgbaColor;
  /** default: the better-contrast of `gray-50` / `gray-900` */
  onSolid?: RgbaColor | undefined;
  /** explicit roles skip derivation (neutral tones keep text / accent = solid) */
  text?: RgbaColor | undefined;
  accent?: RgbaColor | undefined;
  /**
   * the page `subtle` roles are mixed against and `accent` must contrast with; default: the
   * scheme's built-in `bg-default`
   */
  canvas?: RgbaColor | undefined;
  /** the surface `text` must contrast with; default: the scheme's built-in `bg-fill` */
  contrastSurface?: RgbaColor | undefined;
  /** the card background `accent` must contrast with (with `canvas`); default: `bg-raised` */
  surface?: RgbaColor | undefined;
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
  const subtle = mixOklab(solid, derive.subtleAmount, canvas);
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

  return {
    solid: formatHex(solid),
    'solid-hover': formatHex(
      mixOklab(solid, derive.hoverAmount, paletteColor(derive.hoverTarget)),
    ),
    'on-solid': formatHex(onSolid),
    subtle: formatHex(subtle),
    'subtle-hover': formatHex(
      mixOklab(solid, derive.subtleHoverAmount, canvas),
    ),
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
