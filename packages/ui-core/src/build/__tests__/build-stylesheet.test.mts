import browserslist from 'browserslist';
import { browserslistToTargets, transform } from 'lightningcss';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

import { createThemeTokens } from '../../theme/index.mjs';
import { UI_CORE_BROWSERSLIST } from '../browser-support.mjs';
import { buildStylesheet } from '../build-stylesheet.mjs';
import { createGeneratedSass } from '../generated-sass.mjs';

// NOTE: every build compiles all of ui-core's Sass (~0.5 s), so each one is shared by its tests
const TIMEOUT = 30_000;

const SHIPPED_INDEX_CSS = path.join(
  import.meta.dirname,
  '../../../dist/esm/styles/index.css',
);

/**
 * {css} in one spelling, to compare two stylesheets by their rules alone: minified, without
 * whitespace (lightningcss keeps a value with a `var()` as written, so `calc(a * b)` stays spaced
 * on one side) and with `transparent` as `#0000` (the shipped build's spelling, same reason)
 */
const comparableCss = (css: string) =>
  new TextDecoder()
    .decode(
      transform({
        filename: 'comparable.css',
        code: new TextEncoder().encode(css),
        minify: true,
        targets: browserslistToTargets(browserslist(UI_CORE_BROWSERSLIST)),
      }).code,
    )
    // NOTE: before the whitespace goes, which would glue the word to its neighbour
    .replace(/\btransparent\b/g, '#0000')
    .replace(/\s+/g, '');

/** The declarations of the first rule whose selector is exactly {selector} */
const ruleBody = (css: string, selector: string) =>
  new RegExp(
    `(?:^|\\})\\s*${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{([^}]*)\\}`,
  ).exec(css)?.[1] ?? '';

describe('createGeneratedSass()', () => {
  it('rejects breakpoints it cannot build', () => {
    expect(() =>
      createGeneratedSass({ breakpoints: { xxl: '90rem' } as never }),
    ).toThrow(/unknown breakpoint "xxl"/);
    expect(() =>
      createGeneratedSass({ breakpoints: { base: '10rem' } as never }),
    ).toThrow(/"base" breakpoint is the mobile-first default/);
    expect(() =>
      createGeneratedSass({ breakpoints: { md: 'calc(1px + 2rem)' } }),
    ).toThrow(/must be a length in rem, em or px/);
    expect(() => createGeneratedSass({ breakpoints: { md: '30rem' } })).toThrow(
      /"md" \(30rem\) must be wider than "sm" \(36rem\)/,
    );
    // px and rem compare by their rendered width (1rem = 16px)
    expect(() =>
      createGeneratedSass({ breakpoints: { sm: '600px', md: '38rem' } }),
    ).not.toThrow();
  });

  it('rejects tone names that would make invalid class names', () => {
    for (const tone of [
      'Brand',
      'brand_2',
      '2brand',
      'brand--x',
      'transparent',
    ]) {
      expect(() =>
        createGeneratedSass({ tones: { [tone]: '#0f766e' } }),
      ).toThrow(/can't be a tone name/);
    }
  });

  it('rejects a tone color it cannot parse, like createTheme()', () => {
    expect(() => createGeneratedSass({ tones: { brand: 'var(--x)' } })).toThrow(
      /brand/,
    );
  });
});

describe('buildStylesheet()', () => {
  let defaults: string;

  beforeAll(async () => {
    defaults = await buildStylesheet();
  }, TIMEOUT);

  it('compiles index.scss without the typefaces', () => {
    expect(defaults).toContain('.ms-button');
    expect(defaults).toContain('.ms-tone-primary');
    // NOTE: their `url()`s only resolve beside ui-core's own files: `styles/fonts.css` ships them
    expect(defaults).not.toContain('@font-face');
  });

  it('breaks a long word in an alert, whichever text it is in, instead of making it wider', () => {
    // Inline code and (with reset.css) a paragraph have a wrapping of their own: named here too
    const body = ruleBody(
      defaults,
      ':where(.ms-alert__content, .ms-alert__content p, .ms-alert__content .ms-code)',
    ).replace(/\s+/g, ' ');

    // NOTE: both, in this order: Safari before 15.4 knows only the first
    expect(body).toContain(
      'overflow-wrap: break-word; overflow-wrap: anywhere;',
    );
    expect(ruleBody(defaults, ':where(.ms-alert__content)')).toContain(
      'grid-template-columns: minmax(0, 1fr)',
    );
  });

  it('breaks a long word in the title and the text of a dialog, which would scroll sideways', () => {
    expect(
      ruleBody(defaults, ':where(.ms-dialog__title, .ms-dialog__body)'),
    ).toContain('overflow-wrap: break-word');
  });

  it('keeps to the supported browsers by default', () => {
    // the deny-list of `scripts/check-browser-support.mjs`, the features most likely to appear
    for (const feature of [
      '@layer',
      '@container',
      ':has(',
      'color-mix(',
      'light-dark(',
      'oklch(',
    ]) {
      expect(defaults).not.toContain(feature);
    }
  });

  it(
    'minifies on request',
    async () => {
      const minified = await buildStylesheet({ minify: true });

      expect(minified.length).toBeLessThan(defaults.length * 0.95);
      expect(minified).not.toMatch(/\n\s/);
    },
    TIMEOUT,
  );

  it(
    'builds the headless bundle',
    async () => {
      const normalize = await buildStylesheet({ bundle: 'normalize' });

      expect(normalize.length).toBeLessThan(defaults.length);
      // a theme layer (the mainset look) only lives in `index`
      expect(defaults).toContain(':where(.ms-surface--variant-solid)');
      expect(normalize).not.toContain(':where(.ms-surface--variant-solid)');
    },
    TIMEOUT,
  );

  // NOTE: the shipped stylesheet is a build output: CI builds before it tests, locally this needs
  // `pnpm run build` first and is skipped without it
  it.skipIf(!existsSync(SHIPPED_INDEX_CSS))(
    'is the shipped styles/index.css without the typefaces, by default',
    () => {
      const shipped = readFileSync(SHIPPED_INDEX_CSS, 'utf8').replace(
        /@font-face\s*\{[^}]*\}\s*/g,
        '',
      );

      expect(comparableCss(defaults)).toBe(comparableCss(shipped));
    },
  );

  it('rejects an unknown bundle', async () => {
    await expect(buildStylesheet({ bundle: 'all' as never })).rejects.toThrow(
      /unknown bundle "all"/,
    );
  });

  describe('with custom breakpoints', () => {
    let css: string;

    beforeAll(async () => {
      css = await buildStylesheet({
        breakpoints: { md: '50rem', xl: '80rem' },
      });
    }, TIMEOUT);

    it('moves the media queries and the breakpoint tokens', () => {
      expect(defaults).toContain('@media (min-width: 48rem)');
      expect(css).not.toContain('@media (min-width: 48rem)');
      expect(css).toContain('@media (min-width: 50rem)');
      expect(css).toContain('@media (min-width: 80rem)');
      expect(css).toContain('--ms-breakpoint-md: 50rem');
      // the others stay
      expect(css).toContain('@media (min-width: 36rem)');
    });

    it('keeps the responsive classes the props use', () => {
      expect(css).toContain('.ms-flex--flex-direction-column\\@md');
    });
  });

  describe('with custom tones', () => {
    const tones = {
      brand: '#0f766e',
      primary: { light: '#6d28d9', dark: '#a78bfa' },
    };
    let css: string;

    beforeAll(async () => {
      css = await buildStylesheet({ tones });
    }, TIMEOUT);

    it('adds a tone class and every color prop option for a new tone', () => {
      expect(defaults).not.toContain('.ms-tone-brand');
      for (const selector of [
        '.ms-tone-brand',
        '.ms-background--color-brand',
        '.ms-border--color-brand',
        '.ms-text--color-brand',
      ]) {
        expect(css).toContain(selector);
      }
    });

    it('derives a new tone like createTheme() derives a built-in one', () => {
      // the same derivation `error` gets from createTheme() with the same color (`primary` tints
      // the page too, which its soft fill is mixed with)
      const expected = createThemeTokens({
        tones: { error: tones.brand },
      }).light;

      for (const role of ['solid', 'solid-hover', 'subtle', 'text', 'accent']) {
        expect(css).toContain(
          `--ms-color-brand-${role}: ${expected[`--ms-color-error-${role}`]}`,
        );
      }
    });

    it('recolors a built-in tone exactly like createTheme(), per scheme', () => {
      const expected = createThemeTokens({ tones: { primary: tones.primary } });

      expect(css).toContain(
        `--ms-color-primary-solid: ${expected.light['--ms-color-primary-solid']}`,
      );
      expect(css).toContain(
        `--ms-color-primary-solid: ${expected.dark['--ms-color-primary-solid']}`,
      );
      // and the focus ring follows `primary`, as it does at runtime
      expect(css).toContain(
        `--ms-color-focus-ring: ${expected.light['--ms-color-focus-ring']}`,
      );
    });

    it('keeps the tone class contract: the same variables as a built-in tone', () => {
      const variables = (body: string) =>
        [...body.matchAll(/(--ms-tone-[\w-]+):/g)].map((match) => match[1]);

      expect(variables(ruleBody(css, '.ms-tone-brand'))).toEqual(
        variables(ruleBody(css, '.ms-tone-primary')),
      );
    });
  });
});

describe('UI_CORE_BROWSERSLIST', () => {
  it('is the root .browserslistrc', () => {
    const browserslistrc = readFileSync(
      path.join(import.meta.dirname, '../../../../../.browserslistrc'),
      'utf8',
    )
      .split('\n')
      .map((line) => line.replace(/#.*/, '').trim())
      .filter(Boolean);

    expect(UI_CORE_BROWSERSLIST).toEqual(browserslistrc);
  });
});
