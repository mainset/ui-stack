import {
  type Oklch,
  formatRgb,
  oklchToSrgb,
  parseColorOrThrow,
  toOklch,
} from './color.mjs';

/** Steps of the hue scales: light → dark (a ramp may have steps of its own: the neutral one does) */
const SCALE_STEP__OPTIONS = [
  25, 50, 75, 100, 200, 300, 400, 450, 475, 500, 600, 700, 800, 900, 950,
] as const;
type ScaleStep = (typeof SCALE_STEP__OPTIONS)[number];

/**
 * What every scale on a ramp shares: its steps, the lightness of each and how much of the peak
 * chroma it gets
 */
type ScaleRamp<Step extends number = ScaleStep> = {
  /** OKLCH lightness 0..1 per step: the same for every hue, so step N contrasts alike everywhere */
  lightness: Record<Step, number>;
  /** 0..1 of the scale's peak chroma per step (low at the ends, where color reads as tinted gray) */
  chromaShare: Record<Step, number>;
};

/**
 * One scale: a hue and a peak chroma, or a color it must contain exactly (`anchor` at `step`;
 * hue and peak chroma are read from it, the other steps follow the ramp).
 */
type ScaleSource<Step extends number = ScaleStep> =
  { hue: number; chroma: number } | { anchor: string; step: Step };

/** Every step of the ramp as `rgb(r g b)`, out-of-gamut chroma reduced to the most vivid sRGB */
function generateScale<Step extends number>(
  source: ScaleSource<Step>,
  ramp: ScaleRamp<Step>,
): Record<Step, string> {
  let hue: number;
  let peakChroma: number;
  let anchor: { step: Step; value: string } | null = null;
  // NOTE: integer keys enumerate in ascending order, so the steps come light → dark
  const steps = Object.keys(ramp.lightness).map(Number) as Step[];

  if ('anchor' in source) {
    const color = parseColorOrThrow(source.anchor, 'scale anchor');
    const { c, h }: Oklch = toOklch(color);
    hue = h;
    peakChroma = c / ramp.chromaShare[source.step];
    anchor = { step: source.step, value: formatRgb(color) };
  } else {
    hue = source.hue;
    peakChroma = source.chroma;
  }

  return Object.fromEntries(
    steps.map((step) => [
      step,
      step === anchor?.step
        ? anchor.value
        : formatRgb(
            oklchToSrgb({
              l: ramp.lightness[step],
              c: peakChroma * ramp.chromaShare[step],
              h: hue,
            }),
          ),
    ]),
  ) as Record<Step, string>;
}

/** `{ 'gray-50': 'rgb(…)', …, 'violet-950': 'rgb(…)' }` for every source */
function generatePalette<Name extends string, Step extends number>(
  // NOTE: the steps come from the ramp, not from an anchor's `step`
  sources: Record<Name, ScaleSource<NoInfer<Step>>>,
  ramp: ScaleRamp<Step>,
): Record<`${Name}-${Step}`, string> {
  const palette: Record<string, string> = {};

  for (const [name, source] of Object.entries(sources) as [
    Name,
    ScaleSource<Step>,
  ][]) {
    for (const [step, value] of Object.entries<string>(
      generateScale(source, ramp),
    )) {
      palette[`${name}-${step}`] = value;
    }
  }

  return palette as Record<`${Name}-${Step}`, string>;
}

/** `{ 'green-500': 'rgb(…)', … }`: one step of every source, for hues that need no whole scale */
function generatePaletteStep<
  Name extends string,
  Step extends number,
  Picked extends Step,
>(
  sources: Record<Name, ScaleSource<NoInfer<Step>>>,
  ramp: ScaleRamp<Step>,
  step: Picked,
): Record<`${Name}-${Picked}`, string> {
  return Object.fromEntries(
    Object.entries<ScaleSource<Step>>(sources).map(([name, source]) => [
      `${name}-${step}`,
      generateScale(source, ramp)[step],
    ]),
  ) as Record<`${Name}-${Picked}`, string>;
}

export {
  SCALE_STEP__OPTIONS,
  generatePalette,
  generatePaletteStep,
  generateScale,
};
export type { ScaleRamp, ScaleSource, ScaleStep };
