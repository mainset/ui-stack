// @vitest-environment jsdom
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { byRole, click, render } from '../../../../../test/dom.js';
import { SelectionBar } from '../index.mjs';

let unmount: () => void = () => undefined;
afterEach(() => unmount());

describe('SelectionBar', () => {
  it('with nothing selected it is an empty status only, ready to announce', () => {
    const markup = renderToStaticMarkup(
      <SelectionBar slbCount={0} slbOnClear={vi.fn()}>
        <button type="button">Delete</button>
      </SelectionBar>,
    );

    expect(markup).toMatch(
      /^<div tabindex="-1" data-state="closed" class="ms-selection-bar"><div class="ms-selection-bar__summary"><span id="[^"]+" role="status" class="ms-selection-bar__count"><\/span><\/div><\/div>$/,
    );
  });

  it('is a group named by how many are selected, in the same status element', () => {
    const bar = (count: number) => (
      <SelectionBar
        slbCount={count}
        slbGetLabel={(selectedCount) => `${selectedCount} ausgewählt`}
        className="own"
        id="bar"
      >
        <button type="button">Löschen</button>
      </SelectionBar>
    );
    const view = render(bar(0));
    ({ unmount } = view);
    const status = byRole('status')!;
    view.rerender(bar(2));

    const group = byRole('group')!;
    expect(group.id).toBe('bar');
    expect(group.className).toBe('own ms-selection-bar');
    expect(group.getAttribute('aria-labelledby')).toBe(status.id);
    expect(byRole('status')).toBe(status);
    expect(status.textContent).toBe('2 ausgewählt');
    // NOTE: no `slbOnClear`, no button for it
    expect(group.querySelectorAll('button')).toHaveLength(1);
  });

  it('clears, and keeps the focus where the bar was', () => {
    function Page() {
      const [count, setCount] = React.useState(3);

      return (
        <SelectionBar
          slbCount={count}
          slbOnClear={() => setCount(0)}
          slbClearLabel="Auswahl aufheben"
        />
      );
    }

    ({ unmount } = render(<Page />));
    const clear = document.querySelector('button')!;
    expect(clear.getAttribute('aria-label')).toBe('Auswahl aufheben');

    React.act(() => clear.focus());
    click(clear);
    expect(document.querySelector('button')).toBeNull();
    expect(document.activeElement).toBe(
      document.querySelector('.ms-selection-bar'),
    );
  });

  it('never takes the focus when it was elsewhere', () => {
    const view = render(<SelectionBar slbCount={1} />);
    ({ unmount } = view);
    view.rerender(<SelectionBar slbCount={0} />);

    expect(document.activeElement).toBe(document.body);
  });
});
