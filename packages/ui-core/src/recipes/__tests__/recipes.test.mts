import { describe, expect, it } from 'vitest';

import { spacingRecipe, spacingStyleProps } from '../../elements/index.mjs';
import { LAYOUT__CLASS_NAME_CONFIG } from '../../elements/index.mjs';
import { composeStyleProps } from '../../utils/index.mjs';
import {
  badgeRecipe,
  boxStyleProps,
  buttonRecipe,
  controlRecipe,
  extractHoverClassNamesFromProps,
  hoverRecipe,
  inputRecipe,
  selectWrapperRecipe,
  surfaceRecipe,
  toneRecipe,
} from '../index.mjs';

const classes = (className: string) => className.split(' ').sort();

describe('recipes', () => {
  it('buttonRecipe composes surface, control, button and tone', () => {
    expect(
      classes(
        buttonRecipe({
          srfVariant: 'outlined',
          srfTheme: 'error',
          ctlSize: 'sm',
        }),
      ),
    ).toEqual(
      classes(
        'ms-background ms-border ms-surface ms-surface--hover-all ms-surface--variant-outlined ' +
          'ms-control ms-control--size-sm ms-button ms-tone-error',
      ),
    );
  });

  it('a plain buttonRecipe has no variant and no tone: ui-core paints it neutral', () => {
    expect(buttonRecipe({})).not.toMatch(/ms-surface--variant-|ms-tone-/);
  });

  it('badgeRecipe composes surface, badge and tone', () => {
    expect(
      classes(
        badgeRecipe({ srfVariant: 'soft', srfTheme: 'success', bdgSize: 'sm' }),
      ),
    ).toEqual(
      classes(
        'ms-background ms-border ms-surface ms-surface--variant-soft ' +
          'ms-badge ms-badge--size-sm ms-tone-success',
      ),
    );
    expect(badgeRecipe()).toContain('ms-badge ms-badge--size-base');
  });

  it('controlRecipe maps the size', () => {
    expect(controlRecipe({ ctlSize: 'lg' })).toBe(
      'ms-control ms-control--size-lg',
    );
  });

  it('surfaceRecipe adds the tone class only when a tone is set', () => {
    expect(surfaceRecipe({ srfVariant: 'soft' })).not.toMatch(/ms-tone-/);
    expect(surfaceRecipe({ srfTheme: 'success' })).toMatch(
      /(^| )ms-tone-success( |$)/,
    );
  });

  it('toneRecipe', () => {
    expect(toneRecipe('warning')).toBe('ms-tone-warning');
    expect(toneRecipe(undefined)).toBe('');
  });
});

describe('spacing', () => {
  // NOTE: spacing has no base class, each class is self-contained
  it('a plain size is one class', () => {
    expect(
      spacingRecipe({ spcType: 'p', spcScale: 'block', spcSize: 'sm' }),
    ).toBe('ms-spacing--p-block-sm');
  });

  it('a responsive size adds a breakpoint class + its CSS variable', () => {
    const { className, style } = spacingStyleProps({
      spcType: 'pv',
      spcScale: 'section',
      spcSize: { base: 'xs', md: 'lg' },
    });

    expect(classes(className)).toEqual(
      classes('ms-spacing--pv-section-xs ms-spacing--pv@md'),
    );
    expect(style).toEqual({
      '--ms-spacing-pv-at-md': 'var(--ms-spacing-scale-section-lg)',
    });
  });

  it('ignores options that are not declared (no arbitrary CSS via props)', () => {
    const { style } = spacingStyleProps({
      spcType: 'p',
      spcScale: 'block',
      // @ts-expect-error -- not an option
      spcSize: { md: 'calc(100vh)' },
    });

    expect(style).toEqual({});
  });
});

describe('composeStyleProps', () => {
  it('returns the css-var of a responsive gap', () => {
    const { className, style } = composeStyleProps(
      [LAYOUT__CLASS_NAME_CONFIG],
      { layGapSize: { base: 'sm', md: 'lg' } },
    );

    expect(className).toContain('ms-layout--gap-size@md');
    expect(Object.keys(style)).toEqual(['--ms-layout-gap-size-at-md']);
  });
});

describe('boxStyleProps', () => {
  it('combines background, border and responsive spacing', () => {
    const { className, style } = boxStyleProps({
      bgColor: 'fill',
      brdRadius: 'sm',
      spcType: 'p',
      spcScale: 'block',
      spcSize: { base: 'sm', md: 'lg' },
    });

    expect(classes(className)).toEqual(
      classes(
        'ms-background ms-background--color-fill ms-border ms-border--radius-sm ' +
          'ms-spacing--p-block-sm ms-spacing--p@md',
      ),
    );
    expect(style).toEqual({
      '--ms-spacing-p-at-md': 'var(--ms-spacing-scale-block-lg)',
    });
  });
});

describe('inputRecipe', () => {
  it('is a sized control with the field look', () => {
    expect(inputRecipe()).toBe('ms-control ms-control--size-base ms-input');
    expect(inputRecipe({ ctlSize: 'lg' })).toBe(
      'ms-control ms-control--size-lg ms-input',
    );
    expect(selectWrapperRecipe()).toBe('ms-select');
  });
});

describe('hoverRecipe', () => {
  it('returns only the classes of the given props, no base class', () => {
    expect(hoverRecipe()).toBe('');
    expect(hoverRecipe({ hvrEffect: 'lift' })).toBe('ms-hover--lift');
    expect(
      classes(hoverRecipe({ hvrEffect: 'zoom', hvrIsGroup: true })),
    ).toEqual(classes('ms-hover--zoom ms-hover--group'));
  });

  it('ignores an undeclared effect', () => {
    // @ts-expect-error -- not an option
    expect(hoverRecipe({ hvrEffect: 'spin' })).toBe('');
  });

  it('splits the hover props off the rest', () => {
    const [className, restProps] = extractHoverClassNamesFromProps({
      hvrIsGroup: true,
      id: 'card',
    });

    expect(className).toBe('ms-hover--group');
    expect(restProps).toEqual({ id: 'card' });
  });
});
