// NOTE: Node only; the rest of ui-core is typed for the browser, without Node's globals
/// <reference types="node" />
/**
 * `buildStylesheet()`: ui-core's stylesheet compiled with your own breakpoints and tones.
 *
 * Node only, at build time (a script, a bundler config): the values a browser can't change at
 * runtime (media queries, generated classes) are baked into a stylesheet that replaces
 * `@mainset/ui-core/styles/index.css`. Anything else is a runtime value: use `createTheme()`.
 *
 * Needs `sass-embedded` (or `sass`), `lightningcss` and `browserslist` installed beside ui-core.
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { UI_CORE_BROWSERSLIST } from './browser-support.mjs';
import {
  type StylesheetTokenOptions,
  createGeneratedSass,
} from './generated-sass.mjs';

interface BuildStylesheetOptions extends StylesheetTokenOptions {
  /**
   * `'index'` (default): foundation and every element with the mainset look, like
   * `styles/index.css` (without the typefaces: import `styles/fonts.css` beside it).
   * `'normalize'`: the headless layers only, like `styles/normalize.css`.
   */
  bundle?: 'index' | 'normalize' | undefined;
  /** Minify the output (default `false`: readable, your bundler minifies it) */
  minify?: boolean | undefined;
  /**
   * Browsers to compile for (a browserslist query). Default: the ones ui-core supports, so the
   * output uses no newer CSS than the shipped stylesheet.
   */
  browserslist?: string | readonly string[] | undefined;
}

// ----- Optional peer dependencies -----
interface SassImporterResult {
  contents: string;
  syntax: 'scss' | 'css';
}

interface SassModule {
  compileStringAsync(
    source: string,
    options: {
      url: URL;
      importer: {
        canonicalize(url: string): URL | null;
        load(canonicalUrl: URL): SassImporterResult;
      };
      style: 'expanded';
    },
  ): Promise<{ css: string }>;
}

interface LightningCssModule {
  transform(options: {
    filename: string;
    code: Uint8Array;
    minify: boolean;
    targets: unknown;
  }): { code: Uint8Array };
  browserslistToTargets(browsers: string[]): unknown;
}

type BrowserslistModule = (query: string | readonly string[]) => string[];

// NOTE: `pick` reads the API off the module namespace: Sass deprecates its `default` export, while
// browserslist (CommonJS, a function) only has one
async function importPeer<TModule>(
  names: string[],
  pick: (imported: Record<string, unknown>) => TModule,
): Promise<TModule> {
  for (const name of names) {
    try {
      // eslint-disable-next-line no-await-in-loop -- in order: the next name is only a fallback
      return pick(await import(name));
    } catch (error) {
      if ((error as { code?: string }).code !== 'ERR_MODULE_NOT_FOUND') {
        throw error;
      }
    }
  }

  throw new Error(
    `@mainset/ui-core: buildStylesheet() needs ${names.join(' or ')}, install it as a dev dependency: pnpm add -D ${names[0]}`,
  );
}

// ----- Sources -----
/** ui-core's package root: the closest folder with its `package.json`, from `src/` or `dist/esm/` */
function findPackageRoot(): string {
  let dir = path.dirname(fileURLToPath(import.meta.url));

  while (dir !== path.dirname(dir)) {
    const packageJsonPath = path.join(dir, 'package.json');
    if (
      existsSync(packageJsonPath) &&
      JSON.parse(readFileSync(packageJsonPath, 'utf8')).name ===
        '@mainset/ui-core'
    ) {
      return dir;
    }

    dir = path.dirname(dir);
  }

  throw new Error("@mainset/ui-core: can't find the package's own folder");
}

// NOTE: the typefaces' `url()`s are relative to ui-core's sources, they'd break in a stylesheet
// written anywhere else; `styles/fonts.css` ships them, resolved by the app's bundler
const FONTS_USE = "@use './fonts';\n";

/** Entry Sass of a bundle, without the typefaces */
function readEntry(stylesDir: string, bundle: 'index' | 'normalize') {
  const entryPath = path.join(stylesDir, `${bundle}.scss`);
  const source = readFileSync(entryPath, 'utf8');

  return {
    url: pathToFileURL(entryPath),
    source: source.includes(FONTS_USE) ? source.replace(FONTS_USE, '') : source,
  };
}

/** The file a Sass load means: `x` → `x.scss`, `_x.scss`, `x/_index.scss`, `x.css`… */
function resolveSassFile(filePath: string): string | null {
  const dir = path.dirname(filePath);
  const base = path.basename(filePath);
  const candidates = /\.(s?css)$/.test(base)
    ? [base, `_${base}`]
    : [
        `${base}.scss`,
        `_${base}.scss`,
        `${base}.css`,
        `${base}/_index.scss`,
        `${base}/index.scss`,
      ];

  for (const candidate of candidates) {
    const candidatePath = path.join(dir, candidate);
    if (existsSync(candidatePath)) return candidatePath;
  }

  return null;
}

// ----- Build -----
/**
 * ui-core's stylesheet with custom breakpoints and tones, as CSS text.
 *
 * @example
 * // scripts/build-ui-core-css.mjs (run before the app's build)
 * import { buildStylesheet } from '@mainset/ui-core/build';
 * import { writeFile } from 'node:fs/promises';
 *
 * await writeFile(
 *   'src/styles/ui-core.css',
 *   await buildStylesheet({
 *     breakpoints: { md: '50rem' },
 *     tones: { brand: '#0f766e', primary: { light: '#6d28d9', dark: '#a78bfa' } },
 *   }),
 * );
 */
async function buildStylesheet(
  options: BuildStylesheetOptions = {},
): Promise<string> {
  const {
    bundle = 'index',
    minify = false,
    browserslist: query = UI_CORE_BROWSERSLIST,
    ...tokenOptions
  } = options;

  if (bundle !== 'index' && bundle !== 'normalize') {
    throw new TypeError(
      `@mainset/ui-core: unknown bundle "${String(bundle)}", expected "index" or "normalize"`,
    );
  }

  // NOTE: validates the options before loading any peer dependency, so a typo fails fast
  const generated = createGeneratedSass(tokenOptions);

  const [sass, lightningcss, browserslist] = await Promise.all([
    importPeer(
      ['sass-embedded', 'sass'],
      (imported) => imported as unknown as SassModule,
    ),
    importPeer(
      ['lightningcss'],
      (imported) => imported as unknown as LightningCssModule,
    ),
    importPeer(
      ['browserslist'],
      (imported) => imported.default as BrowserslistModule,
    ),
  ]);

  const stylesDir = path.join(findPackageRoot(), 'src', 'styles');
  const generatedPath = path.join(stylesDir, '_generated.scss');
  const entry = readEntry(stylesDir, bundle);

  // NOTE: every load goes through this importer (the entry is loaded by it), so relative loads
  // reach it as absolute `file:` URLs; only `_generated.scss` is swapped for the custom data
  const { css } = await sass.compileStringAsync(entry.source, {
    url: entry.url,
    style: 'expanded',
    importer: {
      canonicalize(url) {
        if (!url.startsWith('file:')) return null;
        const resolved = resolveSassFile(fileURLToPath(url));
        return resolved ? pathToFileURL(resolved) : null;
      },
      load(canonicalUrl) {
        const filePath = fileURLToPath(canonicalUrl);
        if (filePath === generatedPath) {
          return { contents: generated, syntax: 'scss' };
        }

        return {
          contents: readFileSync(filePath, 'utf8'),
          syntax: filePath.endsWith('.css') ? 'css' : 'scss',
        };
      },
    },
  });

  // NOTE: the same lowering and prefixing as the shipped stylesheets get in ui-core's own build
  const { code } = lightningcss.transform({
    filename: `${bundle}.css`,
    code: new TextEncoder().encode(css),
    minify,
    targets: lightningcss.browserslistToTargets(browserslist(query)),
  });

  return new TextDecoder().decode(code);
}

export { buildStylesheet };
export type { BuildStylesheetOptions };
