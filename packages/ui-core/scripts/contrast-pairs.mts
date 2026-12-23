/**
 * Every text / UI color of the built-in themes on every surface it sits on, at rest: what
 * `src/theme/__tests__/contrast.test.mts` gates with WCAG 2 and `contrast-report.mts` prints with APCA too.
 */
import {
  type RgbaColor,
  apcaContrast,
  contrastRatio,
  parseColorOrThrow,
} from '../src/theme/color.mjs';
import type { DeriveToneRolesInput } from '../src/theme/derive.mjs';
import { deriveToneRoles, paletteColor } from '../src/theme/derive.mjs';
import {
  COLOR_SCHEME__OPTIONS,
  type ColorScheme,
  SCHEME__TOKENS,
  TONE__OPTIONS,
  TONE__TOKENS,
  type Tone,
  type ToneDefinition,
} from '../src/tokens/color.tokens.mjs';

type ContrastKind = 'text' | 'ui';

/** A built-in tone's explicit roles: its `text` / `accent` only where it sets them */
const toneRolesInput = (definition: ToneDefinition): DeriveToneRolesInput => ({
  solid: paletteColor(definition.solid),
  onSolid: paletteColor(definition['on-solid']),
  ...(definition.text && { text: paletteColor(definition.text) }),
  ...(definition.accent && { accent: paletteColor(definition.accent) }),
});

type ContrastPair = {
  scheme: ColorScheme;
  /** e.g. `primary text`, `text-muted`, `focus-ring` */
  label: string;
  /** e.g. `bg-raised`, `primary subtle` */
  on: string;
  kind: ContrastKind;
  wcag: number;
  apca: number;
};

/** WCAG 2 minimums: AA text, and non-text contrast for UI parts (borders, focus rings) */
const MIN_CONTRAST__BY_KIND: Record<ContrastKind, number> = {
  text: 4.5,
  ui: 3,
};

// `inverse` is meant for inverted fills, never for text on the page surfaces
const PAGE_TONES = TONE__OPTIONS.filter((tone) => tone !== 'inverse');

// The solids that stand out from the page and from a card by themselves. Not `warning`: an amber is
// too bright for that on white (its dark text is what shows the button)
const STANDALONE_SOLID_TONES = PAGE_TONES.filter((tone) => tone !== 'warning');

function contrastPairs(): ContrastPair[] {
  const pairs: ContrastPair[] = [];

  for (const scheme of COLOR_SCHEME__OPTIONS) {
    const neutrals = SCHEME__TOKENS[scheme];
    const surfaces = {
      'bg-default': paletteColor(neutrals['bg-default']),
      'bg-raised': paletteColor(neutrals['bg-raised']),
      'bg-fill': paletteColor(neutrals['bg-fill']),
      'bg-sunken': paletteColor(neutrals['bg-sunken']),
    };
    const add = (
      pair: Omit<ContrastPair, 'scheme' | 'wcag' | 'apca'> & {
        color: RgbaColor;
        background: RgbaColor;
      },
    ) => {
      const { color, background, ...rest } = pair;

      pairs.push({
        ...rest,
        scheme,
        wcag: contrastRatio(color, background),
        apca: apcaContrast(color, background),
      });
    };

    const addOnSurfaces = (
      label: string,
      color: RgbaColor,
      kind: ContrastKind,
      only?: readonly (keyof typeof surfaces)[],
    ) => {
      for (const [on, background] of Object.entries(surfaces)) {
        if (only && !only.includes(on as keyof typeof surfaces)) continue;
        add({ label, color, on, background, kind });
      }
    };

    for (const name of ['text-base', 'text-muted', 'text-subtle'] as const) {
      addOnSurfaces(name, paletteColor(neutrals[name]), 'text');
    }

    addOnSurfaces(
      'border-strong',
      paletteColor(neutrals['border-strong']),
      'ui',
    );
    addOnSurfaces('focus-ring', paletteColor(neutrals['focus-ring']), 'ui');

    for (const tone of PAGE_TONES as Tone[]) {
      const definition: ToneDefinition = TONE__TOKENS[tone][scheme];
      const roles = deriveToneRoles(scheme, toneRolesInput(definition));
      const color = (role: keyof typeof roles) =>
        parseColorOrThrow(roles[role]);

      addOnSurfaces(`${tone} text`, color('text'), 'text');
      add({
        label: `${tone} text`,
        color: color('text'),
        on: `${tone} subtle`,
        background: color('subtle'),
        kind: 'text',
      });
      // NOTE: the accent (borders, focus, display text) sits on the page and on cards
      addOnSurfaces(`${tone} accent`, color('accent'), 'ui', [
        'bg-default',
        'bg-raised',
      ]);
      if (STANDALONE_SOLID_TONES.includes(tone)) {
        addOnSurfaces(`${tone} solid`, color('solid'), 'ui', [
          'bg-default',
          'bg-raised',
        ]);
      }

      add({
        label: `${tone} on-solid`,
        color: color('on-solid'),
        on: `${tone} solid`,
        background: color('solid'),
        kind: 'text',
      });
    }

    // `inverse` sits on a `base` band: its text on that band and on its own soft fill
    const inverse: ToneDefinition = TONE__TOKENS.inverse[scheme];
    const band = paletteColor(
      inverse.canvas ?? TONE__TOKENS.base[scheme].solid,
    );
    const inverseRoles = deriveToneRoles(scheme, {
      ...toneRolesInput(inverse),
      canvas: band,
    });
    for (const [on, background] of [
      ['base solid', band],
      ['inverse subtle', parseColorOrThrow(inverseRoles.subtle)],
    ] as const) {
      add({
        label: 'inverse text',
        color: parseColorOrThrow(inverseRoles.text),
        on,
        background,
        kind: 'text',
      });
    }

    add({
      label: 'inverse on-solid',
      color: parseColorOrThrow(inverseRoles['on-solid']),
      on: 'inverse solid',
      background: parseColorOrThrow(inverseRoles.solid),
      kind: 'text',
    });
  }

  return pairs;
}

const passesWcag = (pair: ContrastPair) =>
  pair.wcag >= MIN_CONTRAST__BY_KIND[pair.kind];

export { MIN_CONTRAST__BY_KIND, contrastPairs, passesWcag };
export type { ContrastKind, ContrastPair };
