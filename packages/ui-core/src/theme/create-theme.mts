import {
  COLOR_SCHEME__OPTIONS,
  type ColorScheme,
  PALETTE__TOKENS,
  TONE__OPTIONS,
  TONE__TOKENS,
  type Tone,
  type ToneDefinition,
} from '../tokens/color.tokens.mjs';
import { parseColor, parseColorOrThrow } from './color.mjs';
import type { DeriveToneRolesInput } from './derive.mjs';
import { deriveToneRoles } from './derive.mjs';

/** A `--ms-*` custom property, e.g. `--ms-color-bg-default` or `--ms-border-radius-sm` */
type ThemeCustomPropertyName = `--ms-${string}`;
type ThemeCustomProperties = Partial<Record<ThemeCustomPropertyName, string>>;

/** One color (`#rrggbb` / `rgb()`); the other roles are derived. Explicit roles skip derivation. */
type ToneColorDefinition = {
  solid: string;
  /** default: light or dark text, whichever has more WCAG contrast on `solid` */
  onSolid?: string;
  text?: string;
  accent?: string;
};
type ToneColorInput = string | ToneColorDefinition;
/** The same color for both schemes, or one per scheme */
type ThemeToneInput =
  ToneColorInput | { light: ToneColorInput; dark: ToneColorInput };

interface CreateThemeOptions {
  /** Brand colors per tone, e.g. `{ primary: '#0f766e' }` */
  // NOTE: `null` / `undefined` keep the built-in tone (handy for optional user settings)
  tones?: { [tone in Tone]?: ThemeToneInput | null | undefined };
  /**
   * Any other `--ms-*` values per scheme (canvas, text, borders, focus ring…). They are applied
   * after the tones, so they win. A `--ms-color-bg-default` color here is also used as the
   * background the tone's `subtle` roles are mixed against; with `--ms-color-bg-raised`, as the
   * page and cards their `accent` keeps 3:1 on; and a `--ms-color-bg-fill` one as the quiet fill
   * their `text` keeps 4.5:1 on.
   */
  light?: ThemeCustomProperties;
  dark?: ThemeCustomProperties;
}

type ThemeTokens = Record<ColorScheme, ThemeCustomProperties>;

const THEME_STYLE_ID = 'ms-theme';

// NOTE: values end up inside a `<style>` element, so anything that could close a declaration,
// a rule or the element itself is rejected
const UNSAFE_VALUE_RE = /[;{}<>]/;
const PROPERTY_NAME_RE = /^--ms-[\w-]+$/;

function assertCustomProperties(
  properties: ThemeCustomProperties,
  label: string,
) {
  for (const [name, value] of Object.entries(properties)) {
    if (!PROPERTY_NAME_RE.test(name)) {
      throw new TypeError(
        `@mainset/ui-core: ${label} "${name}" is not a --ms-* custom property`,
      );
    }

    if (typeof value !== 'string' || UNSAFE_VALUE_RE.test(value)) {
      throw new TypeError(
        `@mainset/ui-core: ${label} "${name}" has an invalid value "${String(value)}"`,
      );
    }
  }
}

/** The built-in surface a tone sits on, when it isn't the page (`ToneDefinition.canvas`) */
function toneCanvas(tone: Tone, scheme: ColorScheme): string | undefined {
  const definition: ToneDefinition = TONE__TOKENS[tone][scheme];
  return definition.canvas && PALETTE__TOKENS[definition.canvas];
}

function isPerScheme(
  input: ThemeToneInput,
): input is { light: ToneColorInput; dark: ToneColorInput } {
  return typeof input === 'object' && 'light' in input && 'dark' in input;
}

/** A tone's roles that may be given instead of derived */
const EXPLICIT_ROLES = ['onSolid', 'text', 'accent'] as const;

/** The surfaces a tone's roles are derived against, and the custom property that overrides each */
const SURFACE_ROLE_PROPERTIES = [
  ['canvas', '--ms-color-bg-default'],
  ['contrastSurface', '--ms-color-bg-fill'],
  ['surface', '--ms-color-bg-raised'],
] as const;

function toneTokensForScheme(
  tone: string,
  input: ToneColorInput,
  scheme: ColorScheme,
  /** The scheme's overrides: its surfaces (`SURFACE_ROLE_PROPERTIES`) replace the built-in ones */
  overrides: ThemeCustomProperties = {},
): ThemeCustomProperties {
  const definition = typeof input === 'string' ? { solid: input } : input;
  const rolesInput: DeriveToneRolesInput = {
    solid: parseColorOrThrow(definition.solid, `${tone} color`),
  };

  for (const role of EXPLICIT_ROLES) {
    const value = definition[role];

    if (value !== undefined) {
      rolesInput[role] = parseColorOrThrow(value, `${tone} ${role} color`);
    }
  }

  for (const [role, property] of SURFACE_ROLE_PROPERTIES) {
    const value = overrides[property];
    // NOTE: an override that isn't a parseable color (e.g. a `var()`) keeps the built-in surface
    const color = value === undefined ? null : parseColor(value);

    if (color) rolesInput[role] = color;
  }

  const roles = deriveToneRoles(scheme, rolesInput);

  return Object.fromEntries(
    Object.entries(roles).map(([role, value]) => [
      `--ms-color-${tone}-${role}`,
      value,
    ]),
  );
}

/**
 * The 7 roles of any tone, built-in or not, for one scheme, derived exactly like `createTheme()`
 * does: `{ '--ms-color-{tone}-solid': '#…', … }`. Used by `buildStylesheet()` to add tones.
 */
function deriveToneCustomProperties(
  tone: string,
  input: ThemeToneInput,
  scheme: ColorScheme,
): ThemeCustomProperties {
  return toneTokensForScheme(
    tone,
    isPerScheme(input) ? input[scheme] : input,
    scheme,
  );
}

/**
 * Every custom property of a theme, per scheme: each tone's 7 roles (derived exactly like the
 * shipped CSS) followed by the `light` / `dark` overrides.
 * When `primary` is set and no `--ms-color-focus-ring` is given, the focus ring follows it.
 *
 * @example createThemeTokens({ tones: { primary: '#0f766e' } }).dark['--ms-color-primary-text']
 */
function createThemeTokens(options: CreateThemeOptions = {}): ThemeTokens {
  const { tones = {} } = options;
  const result = { light: {}, dark: {} } as ThemeTokens;

  for (const scheme of COLOR_SCHEME__OPTIONS) {
    const overrides = options[scheme] ?? {};
    assertCustomProperties(overrides, `${scheme} property`);

    for (const [tone, input] of Object.entries(tones) as [
      Tone,
      ThemeToneInput | null | undefined,
    ][]) {
      // NOTE: `null` / `undefined` = keep the built-in tone (handy for optional user settings)
      if (input === undefined || input === null) continue;
      if (!TONE__OPTIONS.includes(tone)) {
        throw new TypeError(
          `@mainset/ui-core: unknown tone "${tone}", expected one of ${TONE__OPTIONS.join(', ')}`,
        );
      }

      // NOTE: a tone that sits on a surface of its own (`inverse`, on a `base` band) keeps it
      const canvas = toneCanvas(tone, scheme);

      Object.assign(
        result[scheme],
        toneTokensForScheme(
          tone,
          isPerScheme(input) ? input[scheme] : input,
          scheme,
          canvas
            ? { ...overrides, '--ms-color-bg-default': canvas }
            : overrides,
        ),
      );
    }

    // NOTE: same pairing as the built-in brand: the solid color in light, the lighter text tint in dark
    const tokens = result[scheme];
    const primaryRole =
      scheme === 'light'
        ? tokens['--ms-color-primary-solid']
        : tokens['--ms-color-primary-text'];
    if (primaryRole && !overrides['--ms-color-focus-ring']) {
      tokens['--ms-color-focus-ring'] = primaryRole;
    }

    Object.assign(result[scheme], overrides);
  }

  return result;
}

const declarationBlock = (
  selector: string,
  properties: ThemeCustomProperties,
) =>
  `${selector}{${Object.entries(properties)
    .map(([name, value]) => `${name}:${value}`)
    .join(';')}}`;

/**
 * CSS text for a theme, in the scheme-aware override pattern (light, dark, `system` and nested
 * `data-theme` subtrees). Its selectors outrank the built-in 0-specificity tokens, so it wins in
 * any load order. Returns `''` for an empty theme.
 *
 * @example
 * const css = createTheme({ tones: { primary: '#0f766e', error: '#be123c' } });
 * // server: `<style id="ms-theme">${css}</style>`, client: `applyTheme(options)`
 */
function createTheme(options: CreateThemeOptions = {}): string {
  const { light, dark } = createThemeTokens(options);
  const blocks: string[] = [];

  if (Object.keys(light).length) {
    blocks.push(
      declarationBlock(':root,[data-theme=light],[data-theme=system]', light),
    );
  }

  if (Object.keys(dark).length) {
    blocks.push(
      declarationBlock('[data-theme=dark]', dark),
      `@media (prefers-color-scheme:dark){${declarationBlock('[data-theme=system]', dark)}}`,
    );
  }

  return blocks.join('\n');
}

type ApplyThemeOptions = {
  /** id of the `<style>` element, reused when it already exists (e.g. server-rendered) */
  id?: string;
  /** CSP nonce for a newly created `<style>` element */
  nonce?: string;
  document?: Document;
};

/**
 * Browser only: writes the theme into one `<style>` element in `<head>`, creating it once.
 * `null` / an empty theme removes the element, restoring the built-in theme.
 */
function applyTheme(
  theme: CreateThemeOptions | null | undefined,
  {
    id = THEME_STYLE_ID,
    nonce,
    document: doc = document,
  }: ApplyThemeOptions = {},
): HTMLStyleElement | null {
  const css = theme ? createTheme(theme) : '';
  let style = doc.getElementById(id) as HTMLStyleElement | null;

  if (!css) {
    style?.remove();
    return null;
  }

  if (!style) {
    style = doc.createElement('style');
    style.id = id;
    if (nonce) style.nonce = nonce;
    doc.head.appendChild(style);
  }

  style.textContent = css;

  return style;
}

export {
  applyTheme,
  createTheme,
  createThemeTokens,
  deriveToneCustomProperties,
  THEME_STYLE_ID,
};
export type {
  ApplyThemeOptions,
  CreateThemeOptions,
  ThemeCustomProperties,
  ThemeCustomPropertyName,
  ThemeTokens,
  ThemeToneInput,
  ToneColorDefinition,
  ToneColorInput,
};
