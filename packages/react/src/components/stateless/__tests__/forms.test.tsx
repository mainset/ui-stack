// @vitest-environment jsdom
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { at, click, render } from '../../../../test/dom.js';
import { RadioCard } from '../RadioCard/index.mjs';
import { SegmentedControl } from '../SegmentedControl/index.mjs';

const html = (element: React.ReactElement) => renderToStaticMarkup(element);

let unmount: () => void = () => undefined;

afterEach(() => unmount());

const OPTIONS = [
  { value: 'violet', label: 'Violet' },
  { value: 'orange', label: 'Orange' },
  { value: 'ink', label: 'Ink', isDisabled: true },
] as const;

type Accent = (typeof OPTIONS)[number]['value'];

const radios = () =>
  Array.from(
    document.querySelectorAll<HTMLInputElement>('input[type="radio"]'),
  );

describe('SegmentedControl', () => {
  it('is a radiogroup of native radios sharing one name', () => {
    expect(
      html(
        <SegmentedControl
          aria-label="Accent"
          sgcName="accent"
          sgcSize="sm"
          sgcIsFullWidth
          sgcOptions={OPTIONS.slice(0, 2)}
          sgcValue="violet"
          sgcOnChange={() => undefined}
        />,
      ),
    ).toBe(
      '<div role="radiogroup" class="ms-segmented-control ms-segmented-control--full-width ms-segmented-control--size-sm" aria-label="Accent">' +
        '<label class="ms-segmented-control__item"><input type="radio" class="ms-segmented-control__input" name="accent" checked="" value="violet"/><span class="ms-segmented-control__label">Violet</span></label>' +
        '<label class="ms-segmented-control__item"><input type="radio" class="ms-segmented-control__input" name="accent" value="orange"/><span class="ms-segmented-control__label">Orange</span></label>' +
        '</div>',
    );
  });

  it('is controlled: it reports a choice and shows only what it is given', () => {
    const onChange = vi.fn();
    const view = render(
      <SegmentedControl<Accent>
        aria-label="Accent"
        sgcOptions={OPTIONS}
        sgcValue="violet"
        sgcOnChange={onChange}
      />,
    );
    unmount = view.unmount;

    click(at(radios(), 1));
    expect(onChange).toHaveBeenCalledWith('orange');
    // no state of its own: the selection stays until the value changes
    expect(radios().map((radio) => radio.checked)).toEqual([
      true,
      false,
      false,
    ]);

    view.rerender(
      <SegmentedControl<Accent>
        aria-label="Accent"
        sgcOptions={OPTIONS}
        sgcValue="orange"
        sgcOnChange={onChange}
      />,
    );
    expect(radios().map((radio) => radio.checked)).toEqual([
      false,
      true,
      false,
    ]);
  });

  it('an icon-only option is named by its ariaLabel; null selects none', () => {
    const markup = html(
      <SegmentedControl
        aria-label="Theme"
        sgcOptions={[
          { value: 'dark', label: '☾', ariaLabel: 'Dark' },
          { value: 'light', label: '☀', ariaLabel: 'Light' },
        ]}
        sgcValue={null}
        sgcOnChange={() => undefined}
      />,
    );

    expect(markup).toMatch(/aria-label="Dark"[^>]*value="dark"/);
    expect(markup).toMatch(/aria-label="Light"[^>]*value="light"/);
    expect(markup).not.toContain('checked');
  });

  it('a disabled option is a disabled radio; the name is generated when not given', () => {
    const view = render(
      <SegmentedControl<Accent>
        aria-label="Accent"
        sgcOptions={OPTIONS}
        sgcValue="violet"
        sgcOnChange={() => undefined}
      />,
    );
    unmount = view.unmount;

    expect(at(radios(), 2).disabled).toBe(true);
    expect(new Set(radios().map((radio) => radio.name)).size).toBe(1);
    expect(at(radios(), 0).name).not.toBe('');
  });
});

describe('RadioCard', () => {
  it('is a labelled native radio with its hint, the text right after the radio', () => {
    expect(
      html(
        <RadioCard name="machine" value="standard" rdcHint="2 CPU, 4 GB">
          Standard
        </RadioCard>,
      ),
    ).toBe(
      '<label class="ms-choice ms-choice--card"><input type="radio" class="ms-radio" name="machine" value="standard"/><span>Standard<span class="ms-choice__hint">2 CPU, 4 GB</span></span></label>',
    );
  });

  it('is picked by a click anywhere on it', () => {
    const onChange = vi.fn();
    ({ unmount } = render(
      <RadioCard name="machine" rdcHint="8 CPU, 16 GB" onChange={onChange}>
        Large
      </RadioCard>,
    ));

    click(document.querySelector<HTMLElement>('.ms-choice__hint')!);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(at(radios(), 0).checked).toBe(true);
  });
});
