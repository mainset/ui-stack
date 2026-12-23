// @vitest-environment jsdom
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { click, render } from '../../../../../test/dom.js';
import { Tag } from '../Tag.js';

let unmount: () => void = () => undefined;

afterEach(() => unmount());

/** The accessible name `aria-labelledby` makes: each id's own label, else its text */
const nameOf = (element: Element) =>
  element
    .getAttribute('aria-labelledby')!
    .split(' ')
    .map((id) => document.getElementById(id)!)
    .map((label) => label.getAttribute('aria-label') ?? label.textContent)
    .join(' ');

describe('Tag', () => {
  it('is its text alone when it can’t be removed', () => {
    const markup = renderToStaticMarkup(
      <Tag tagSize="sm" className="mine" title="Production">
        Production
      </Tag>,
    );

    expect(markup).toContain(
      '<span class="mine ms-tag ms-tag--size-sm" title="Production">',
    );
    expect(markup).not.toContain('<button');
  });

  it('the × button is named by its label and the tag’s text, and submits no form', () => {
    const onRemove = vi.fn();
    ({ unmount } = render(
      <Tag tagOnRemove={onRemove} tagRemoveLabel="Entfernen">
        <b>eu-central</b>-1
      </Tag>,
    ));

    const button = document.querySelector('button')!;
    expect(nameOf(button)).toBe('Entfernen eu-central-1');
    expect(button.type).toBe('button');

    click(button);
    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});
