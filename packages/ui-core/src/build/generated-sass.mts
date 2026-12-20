/**
 * The Sass data ui-core's stylesheets are compiled from (`src/styles/_generated.scss`): token values
 * and every `*__CLASS_NAME_CONFIG`, serialised as Sass maps. TS stays the single source of truth.
 *
 * Without options it is the committed `_generated.scss` (`scripts/codegen.mts` formats and writes
 * it); with options, the data of a custom build (`buildStylesheet()`), so a custom stylesheet goes
 * through exactly the same Sass as the shipped one.
 */
import * as blocks from '../blocks/index.mjs';
import * as elements from '../elements/index.mjs';
import {
  type ThemeToneInput,
  createThemeTokens,
  deriveToneCustomProperties,
} from '../theme/create-theme.mjs';
import {
  deriveToneRoles,
  deriveTransparentHover,
  paletteColor,
} from '../theme/derive.mjs';
import * as tokens from '../tokens/index.mjs';
import type { ClassNameFromPropConfig } from '../utils/index.mjs';

/** The token values a custom build may change */
interface StylesheetTokenOptions {
  /**
   * New `min-width`s of the built-in breakpoints, e.g. `{ md: '50rem' }`. The names stay (they
   * are the responsive props' keys); `base` stays 0; the widths must keep growing.
   */
  breakpoints?:
    | {
        [breakpoint in Exclude<tokens.Breakpoint, 'base'>]?: string | undefined;
      }
    | undefined;
  /**
   * Built-in tones with new colors, or new tones (`ms-tone-{name}` and every color prop's
   * option), in `createTheme()`'s format: one color, `{ solid, onSolid?, text?, accent? }`, or
   * one of those per scheme. The other roles are derived the same way as the built-in ones.
   */
  tones?: Record<string, ThemeToneInput | null | undefined> | undefined;
}

// ----- Sass serialisation -----
type SassData =
  | string
  | number
  | boolean
  | Raw
  | SassData[]
  | SassMap
  // NOTE: a `Map` keeps insertion order (objects move integer-like keys such as `'4'` first)
  | Map<string, SassData>;
type SassMap = { [key: string]: SassData };

/** A CSS value emitted as-is (unquoted), e.g. `0.25rem`, `rgb(0 0 0)` */
// NOTE: no TS parameter properties — Node's type stripping only supports erasable syntax
class Raw {
  readonly value: string | number;

  constructor(value: string | number) {
    this.value = value;
  }
}

const quote = (value: string) => `'${value.replace(/'/g, "\\'")}'`;

function toSass(value: SassData): string {
  if (value instanceof Raw) return String(value.value);
  if (typeof value === 'string') return quote(value);
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }

  if (Array.isArray(value)) {
    // NOTE: the trailing comma keeps single-item lists as lists
    return `(${value.map(toSass).join(', ')},)`;
  }

  const entries = (
    value instanceof Map ? [...value] : Object.entries(value)
  ).map(([key, entry]) => `${quote(key)}: ${toSass(entry)}`);
  return entries.length ? `(${entries.join(', ')})` : '()';
}

const rawValues = (record: Record<string, string | number>): SassMap =>
  Object.fromEntries(
    Object.entries(record).map(([key, value]) => [key, new Raw(value)]),
  );

// ----- Options -----
const BUILT_IN_TONES: readonly string[] = tokens.TONE__OPTIONS;
const TONE_NAME_RE = /^[a-z][a-z\d]*(?:-[a-z\d]+)*$/;
const BREAKPOINT_VALUE_RE = /^(\d*\.?\d+)(px|rem|em)$/;
const PX_PER_REM = 16;

// NOTE: a declaration, not an arrow: only then does a call narrow like `throw` does
function fail(message: string): never {
  throw new TypeError(`@mainset/ui-core: ${message}`);
}

const isBreakpoint = (name: string): name is tokens.Breakpoint =>
  name in tokens.BREAKPOINT__TOKENS;

const toPx = (value: string) => {
  const [, amount = '0', unit] = BREAKPOINT_VALUE_RE.exec(value) ?? [];
  return parseFloat(amount) * (unit === 'px' ? 1 : PX_PER_REM);
};

function resolveBreakpoints(
  overrides: StylesheetTokenOptions['breakpoints'] = {},
): Record<tokens.Breakpoint, string> {
  const result: Record<tokens.Breakpoint, string> = {
    ...tokens.BREAKPOINT__TOKENS,
  };

  for (const [name, value] of Object.entries(overrides)) {
    if (value === undefined) continue;
    if (!isBreakpoint(name)) {
      fail(
        `unknown breakpoint "${name}", expected one of ${tokens.BREAKPOINT__OPTIONS.join(', ')}`,
      );
    }

    if (name === tokens.BREAKPOINT__DEFAULT) {
      fail(
        `the "${name}" breakpoint is the mobile-first default (min-width 0)`,
      );
    }

    if (typeof value !== 'string' || !BREAKPOINT_VALUE_RE.test(value)) {
      fail(
        `breakpoint "${name}" must be a length in rem, em or px, got "${String(value)}"`,
      );
    }

    result[name] = value;
  }

  // NOTE: mobile-first `min-width` queries only work in order: a smaller "larger" breakpoint
  // would override the one before it at every width
  tokens.BREAKPOINT__OPTIONS.reduce((previous, name) => {
    if (toPx(result[name]) <= toPx(result[previous])) {
      fail(
        `breakpoint "${name}" (${result[name]}) must be wider than "${previous}" (${result[previous]})`,
      );
    }

    return name;
  });

  return result;
}

/** Built-in tones with new colors, and tones to add, without the `null` / `undefined` ones */
function resolveTones(tones: StylesheetTokenOptions['tones'] = {}) {
  const builtIn: Partial<Record<tokens.Tone, ThemeToneInput>> = {};
  const added: Record<string, ThemeToneInput> = {};

  for (const [tone, input] of Object.entries(tones)) {
    if (input === undefined || input === null) continue;

    if (BUILT_IN_TONES.includes(tone)) {
      builtIn[tone as tokens.Tone] = input;
    } else if (!TONE_NAME_RE.test(tone) || tone === 'transparent') {
      fail(
        `"${tone}" can't be a tone name: lowercase letters, digits and single hyphens (e.g. "brand", "accent-2"), not "transparent"`,
      );
    } else {
      added[tone] = input;
    }
  }

  return { builtIn, added: Object.keys(added).length ? added : null };
}

// ----- Class-name configs -----
// NOTE: an added tone joins every prop that offers all the built-in tones (the color props),
// right after the last of them
function withAddedTones(options: readonly unknown[], addedTones: string[]) {
  const result = [...options];
  if (
    !addedTones.length ||
    !BUILT_IN_TONES.every((tone) => result.includes(tone))
  ) {
    return result;
  }

  const lastTone = Math.max(
    ...BUILT_IN_TONES.map((tone) => result.indexOf(tone)),
  );
  result.splice(lastTone + 1, 0, ...addedTones);
  return result;
}

function collectClassNameConfigs(addedTones: string[]): SassMap {
  const configMap: SassMap = {};

  for (const [exportName, exported] of Object.entries({
    ...elements,
    ...blocks,
  })) {
    if (!exportName.endsWith('__CLASS_NAME_CONFIG')) continue;

    const { baseClass, isSingleClassComposed, classNameDefinitionByPropName } =
      exported as ClassNameFromPropConfig;
    const propMap: SassMap = {};

    for (const [propName, definition] of Object.entries(
      classNameDefinitionByPropName,
    )) {
      propMap[propName] = {
        modifier: definition.modifier ?? '',
        options: withAddedTones(definition.options, addedTones) as SassData[],
        // `false` | `'class'` | `'css-var'`
        responsive: definition.responsive ?? false,
        ...(definition.cssValue && { 'css-value': definition.cssValue }),
      };
    }

    configMap[baseClass] = {
      composed: Boolean(isSingleClassComposed),
      props: propMap,
    };
  }

  return configMap;
}

// ----- Color scheme values -----
// NOTE: derived roles come from the same `deriveToneRoles()` that `createTheme()` runs in the
// browser, so a runtime theme and the shipped CSS can't drift apart
const paletteVar = (name: tokens.PaletteColor) =>
  new Raw(`var(--ms-palette-${name})`);

/** `--ms-color-primary-solid` → `color-primary-solid`, the scheme token map's key */
const tokenName = (customProperty: string) =>
  customProperty.replace(/^--ms-/, '');

/** `(token name: value)` of one scheme; plain values, no references to other semantic tokens */
function schemeTokenMap(
  scheme: tokens.ColorScheme,
  tones: ReturnType<typeof resolveTones>,
): Map<string, SassData> {
  const derivation = tokens.TONE_DERIVATION__TOKENS[scheme];
  const neutrals = tokens.SCHEME__TOKENS[scheme];
  const map = new Map<string, SassData>();

  for (const [name, ref] of Object.entries(neutrals)) {
    map.set(`color-${name}`, paletteVar(ref));
  }

  for (const tone of tokens.TONE__OPTIONS) {
    const definition: tokens.ToneDefinition = tokens.TONE__TOKENS[tone][scheme];
    const derived = deriveToneRoles(scheme, {
      solid: paletteColor(definition.solid),
      onSolid: paletteColor(definition['on-solid']),
      canvas: paletteColor(definition.canvas ?? neutrals['bg-default']),
    });
    // NOTE: a role that isn't mixed (`solid` already has the contrast) stays a palette reference,
    // so palette overrides reach it
    const roleValue = (role: 'text' | 'accent') => {
      const explicit = definition[role];
      if (explicit) return paletteVar(explicit);
      return derived[role] === derived.solid
        ? paletteVar(definition.solid)
        : new Raw(derived[role]);
    };

    const prefix = `color-${tone}`;

    map.set(`${prefix}-solid`, paletteVar(definition.solid));
    map.set(`${prefix}-solid-hover`, new Raw(derived['solid-hover']));
    map.set(`${prefix}-on-solid`, paletteVar(definition['on-solid']));
    map.set(`${prefix}-subtle`, new Raw(derived.subtle));
    map.set(`${prefix}-subtle-hover`, new Raw(derived['subtle-hover']));
    map.set(`${prefix}-text`, roleValue('text'));
    map.set(`${prefix}-accent`, roleValue('accent'));
  }

  // NOTE: recolored built-in tones go through `createThemeTokens()` itself, so a custom build
  // matches a runtime theme with the same options (the focus ring following `primary` included)
  const recolored = createThemeTokens({ tones: tones.builtIn })[scheme];
  for (const [name, value] of Object.entries(recolored)) {
    map.set(tokenName(name), new Raw(value as string));
  }

  for (const [tone, input] of Object.entries(tones.added ?? {})) {
    const roles = deriveToneCustomProperties(tone, input, scheme);
    for (const [name, value] of Object.entries(roles)) {
      map.set(tokenName(name), new Raw(value as string));
    }
  }

  map.set(
    'color-transparent-solid-hover',
    new Raw(
      deriveTransparentHover(scheme, paletteColor(neutrals['text-base'])),
    ),
  );
  map.set('shadow-color', new Raw(derivation.shadowColor));

  return map;
}

// ----- Output -----
const HEADER = [
  '// AUTO-GENERATED by `scripts/codegen.mts` — DO NOT EDIT.',
  '// Source of truth: `src/tokens/*` and every `*__CLASS_NAME_CONFIG`. Run `pnpm codegen` to update.',
  '/* stylelint-disable */',
  '',
];

/** The source of `_generated.scss` (unformatted), for the built-in tokens or a custom build */
function createGeneratedSass(options: StylesheetTokenOptions = {}): string {
  const breakpoints = resolveBreakpoints(options.breakpoints);
  const tones = resolveTones(options.tones);
  const addedTones = Object.keys(tones.added ?? {});
  const toneMap: SassMap = { ...tokens.TONE__TOKENS };
  for (const tone of addedTones) {
    // NOTE: only the keys are read by the stylesheets; the values live in `scheme-token-map`
    toneMap[tone] = {};
  }

  const variables: [string, SassData][] = [
    ['palette-map', rawValues(tokens.PALETTE__TOKENS)],
    ['tone-map', toneMap],
    ['scheme-map', tokens.SCHEME__TOKENS],
    [
      'scheme-token-map',
      new Map(
        tokens.COLOR_SCHEME__OPTIONS.map((scheme) => [
          scheme,
          schemeTokenMap(scheme, tones),
        ]),
      ),
    ],
    [
      'space-map',
      new Map(
        tokens.SPACE__KEYS.map((key) => [
          key,
          new Raw(tokens.SPACE__TOKENS[key]),
        ]),
      ),
    ],
    ['spacing-scale-map', tokens.SPACING_SCALE__TOKENS],
    ['layout-gap-map', tokens.LAYOUT_GAP__TOKENS],
    ['breakpoint-map', rawValues(breakpoints)],
    ['container-map', rawValues(tokens.CONTAINER__TOKENS)],
    ['border-radius-map', rawValues(tokens.BORDER_RADIUS__TOKENS)],
    ['border-width-map', rawValues(tokens.BORDER_WIDTH__TOKENS)],
    ['z-index-map', rawValues(tokens.Z_INDEX__TOKENS)],
    ['heading-level-size-map', elements.HEADING_LEVEL__SIZES],
    ['class-name-config-map', collectClassNameConfigs(addedTones)],
  ];

  return [
    ...HEADER,
    ...variables.map(([name, value]) => `$${name}: ${toSass(value)};\n`),
  ].join('\n');
}

export { createGeneratedSass };
export type { StylesheetTokenOptions };
