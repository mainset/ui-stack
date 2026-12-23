// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';

import { at, render } from '../../../../test/dom.js';
import { Checkbox, Radio } from '../../../elements/Choice/index.mjs';
import { Fieldset } from '../Fieldset/index.mjs';

let unmount: () => void = () => undefined;

afterEach(() => unmount());

/** Renders {element} and returns the fieldset */
function mount(element: React.ReactElement) {
  let container: HTMLElement;
  ({ container, unmount } = render(element));
  return container.querySelector('fieldset')!;
}

describe('Fieldset', () => {
  it('is named by its legend, described by nothing it does not have', () => {
    const fieldset = mount(
      <Fieldset fdsLegend="Plan" className="plan" id="plan">
        <Radio name="plan" value="team" />
      </Fieldset>,
    );

    expect(fieldset.className).toBe('plan ms-fieldset');
    expect(fieldset.id).toBe('plan');
    // The first child, or the browser wouldn't take it as the group's name
    expect(fieldset.firstElementChild!.outerHTML).toBe(
      '<legend class="ms-fieldset__legend ms-label">Plan</legend>',
    );
    expect(fieldset.hasAttribute('aria-describedby')).toBe(false);
    expect(fieldset.querySelector('p')).toBeNull();
  });

  it('the hint and the error describe it, after a description of its own', () => {
    const fieldset = mount(
      <Fieldset
        fdsLegend="Notify me about"
        fdsHint="By email"
        fdsError="Choose at least one"
        fdsIsRequired
        aria-describedby="intro"
      >
        <Checkbox name="topics">Failed deploys</Checkbox>
      </Fieldset>,
    );
    const ids = fieldset.getAttribute('aria-describedby')!.split(' ');

    expect(ids).toHaveLength(3);
    expect(at(ids, 0)).toBe('intro');
    expect(document.getElementById(at(ids, 1))!.textContent).toBe('By email');
    expect(document.getElementById(at(ids, 2))!.textContent).toBe(
      'Choose at least one',
    );
    expect(document.getElementById(at(ids, 2))!.className).toBe(
      'ms-field__error',
    );
    expect(fieldset.querySelector('legend')!.className).toContain(
      'ms-label--required',
    );
  });

  it('disabled leaves its values out of the form', () => {
    ({ unmount } = render(
      <form>
        <Fieldset fdsLegend="Topics" disabled>
          <Checkbox name="topics" value="deploys" defaultChecked />
        </Fieldset>
      </form>,
    ));

    expect([
      ...new FormData(document.querySelector('form')!).keys(),
    ]).toHaveLength(0);
  });
});
