// @vitest-environment jsdom
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { byText, click, render } from '../../../../../test/dom.js';
import { Input } from '../../../../elements/Input/index.mjs';
import { Button } from '../../Button/index.mjs';
import { Field } from '../../Field/index.mjs';
import { InputGroup } from '../InputGroup.js';

let unmount: () => void = () => undefined;
afterEach(() => unmount());

const input = () => document.querySelector('input')!;
const clearButton = () =>
  document.querySelector<HTMLElement>('[aria-label="Clear"]')!;

function pressMouse(target: Element) {
  const event = new MouseEvent('mousedown', {
    bubbles: true,
    cancelable: true,
  });
  React.act(() => {
    target.dispatchEvent(event);
  });
  return event;
}

describe('InputGroup', () => {
  it('is a control-sized frame, the input in it of the same size', () => {
    expect(
      renderToStaticMarkup(
        <InputGroup ctlSize="sm" ingStart={<svg />}>
          <Input name="search" />
        </InputGroup>,
      ),
    ).toBe(
      '<div class="ms-control ms-control--size-sm ms-input-group">' +
        '<span class="ms-input-group__start"><svg></svg></span>' +
        '<input class="ms-control ms-control--size-sm ms-input" type="text" name="search"/>' +
        '<span class="ms-input-group__frame" aria-hidden="true"></span>' +
        '</div>',
    );
  });

  it('hands what a Field gives it to the input, and its texts describe it', () => {
    ({ unmount } = render(
      <Field fldLabel="Limit" fldHint="Per month" fldError="Too low">
        <InputGroup ingEnd="EUR">
          <Input required />
        </InputGroup>
      </Field>,
    ));

    const label = byText('Limit') as HTMLLabelElement;
    expect(label.htmlFor).toBe(input().id);
    expect(input().required).toBe(true);
    expect(input().getAttribute('aria-invalid')).toBe('true');
    expect(
      input()
        .getAttribute('aria-describedby')!
        .split(' ')
        .map((id) => document.getElementById(id)!.textContent),
    ).toEqual(['EUR', 'Per month', 'Too low']);
    // the group itself is only a box
    expect(input().parentElement!.id).toBe('');
  });

  it('a press on an add-on focuses the input, one on a button in it does not', () => {
    ({ unmount } = render(
      <InputGroup
        ingStart="https://"
        ingEnd={<Button aria-label="Copy">c</Button>}
      >
        <Input />
      </InputGroup>,
    ));

    expect(pressMouse(byText('https://')).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(input());

    input().blur();
    expect(pressMouse(byText('c')).defaultPrevented).toBe(false);
    expect(document.activeElement).not.toBe(input());
  });

  it('the × empties an uncontrolled input and gives it the focus', () => {
    const onClear = vi.fn();
    ({ unmount } = render(
      <InputGroup ingOnClear={onClear}>
        <Input defaultValue="kolvane.example" />
      </InputGroup>,
    ));
    // the × shows while the placeholder doesn't
    expect(input().placeholder).toBe(' ');

    click(clearButton());
    expect(input().value).toBe('');
    expect(document.activeElement).toBe(input());
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('the × empties a controlled input through its onChange', () => {
    function Search() {
      const [query, setQuery] = React.useState('main');
      return (
        <>
          <InputGroup ingOnClear={() => undefined}>
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </InputGroup>
          <output>{`query: ${query}`}</output>
        </>
      );
    }

    ({ unmount } = render(<Search />));

    click(clearButton());
    expect(input().value).toBe('');
    expect(document.querySelector('output')!.textContent).toBe('query: ');
  });

  it.each([{ disabled: true }, { readOnly: true }])(
    'has no × when it can not be changed: %o',
    (props) => {
      ({ unmount } = render(
        <InputGroup ingOnClear={() => undefined}>
          <Input defaultValue="kolvane.example" {...props} />
        </InputGroup>,
      ));
      expect(clearButton()).toBeNull();
    },
  );
});
