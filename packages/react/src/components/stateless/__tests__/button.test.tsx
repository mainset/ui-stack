// @vitest-environment jsdom
import React from 'react';
import { afterEach, expect, it, vi } from 'vitest';

import { click, render } from '../../../../test/dom.js';
import { Button } from '../Button/index.mjs';

let unmount: () => void = () => undefined;

afterEach(() => unmount());

it('a pending button does nothing, whatever `disabled` says, and keeps the focus', () => {
  const onClick = vi.fn();
  const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
  const form = (isPending: boolean) => (
    <form onSubmit={onSubmit}>
      <Button
        type="submit"
        // What an app writes for its own reason: `disabled={!canSave}`
        disabled={false}
        btnIsPending={isPending}
        onClick={onClick}
      >
        Create key
      </Button>
    </form>
  );
  const { rerender, ...view } = render(form(false));
  unmount = view.unmount;
  const button = view.container.querySelector('button')!;
  button.focus();
  click(button);
  expect(onSubmit).toHaveBeenCalledTimes(1);

  rerender(form(true));
  // NOTE: Enter in a field is a click on the submit button too
  click(button);
  expect(onSubmit).toHaveBeenCalledTimes(1);
  expect(onClick).toHaveBeenCalledTimes(1);
  expect(button.getAttribute('aria-disabled')).toBe('true');
  expect(button.getAttribute('aria-busy')).toBe('true');
  expect(document.activeElement).toBe(button);
});
