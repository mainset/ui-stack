// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { render } from '../../../../../test/dom.js';
import { CopyField } from '../index.mjs';

const writeText = vi.fn<(text: string) => Promise<void>>();

// NOTE: jsdom has no Clipboard API
Object.defineProperty(navigator, 'clipboard', {
  configurable: true,
  value: { writeText },
});

let unmount: () => void = () => undefined;

afterEach(() => unmount());

describe('CopyField', () => {
  it('labels a read-only input, described by its hint, with an icon button that copies it', async () => {
    writeText.mockResolvedValue(undefined);
    let container: HTMLElement;
    ({ container, unmount } = render(
      <CopyField
        cpfLabel="App id"
        cpfValue="hap_01"
        cpfHint="Paste it into the workflow"
        cpyLabel="Copy the app id"
      />,
    ));

    const field = container.firstElementChild!;
    expect(field.className).toBe('ms-field');
    const input = container.querySelector('input')!;
    const label = container.querySelector('label')!;
    expect(label.htmlFor).toBe(input.id);
    expect(label.textContent).toBe('App id');
    expect(input.readOnly).toBe(true);
    expect(input.value).toBe('hap_01');
    const hint = container.querySelector('.ms-field__hint')!;
    expect(input.getAttribute('aria-describedby')).toBe(hint.id);

    const button = container.querySelector('button')!;
    expect(button.getAttribute('aria-label')).toBe('Copy the app id');
    await React.act(async () => button.click());
    expect(writeText).toHaveBeenCalledWith('hap_01');
  });
});
