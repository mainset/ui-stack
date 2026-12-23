// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';

import { render } from '../../../test/dom.js';
import { useRowSelection } from '../useRowSelection.mjs';

const IDS = ['a', 'b', 'c', 'd', 'e'];

let unmount: () => void = () => undefined;
afterEach(() => unmount());

function setup(initialIds: readonly string[] = IDS) {
  let current!: ReturnType<typeof useRowSelection<string>>;
  function List({ ids }: { ids: readonly string[] }) {
    current = useRowSelection({ ids });
    return null;
  }

  const view = render(<List ids={initialIds} />);
  ({ unmount } = view);

  return {
    selection: () => current,
    act: (run: (selection: typeof current) => void) =>
      React.act(() => run(current)),
    show: (ids: readonly string[]) => view.rerender(<List ids={ids} />),
  };
}

describe('useRowSelection', () => {
  it('toggles a row; the selected ids keep the order of the list', () => {
    const { selection, act } = setup();
    act(({ toggle }) => toggle('c'));
    act(({ toggle }) => toggle('a'));

    expect(selection().selectedIds).toEqual(['a', 'c']);
    expect(selection().isSelected('a')).toBe(true);
    expect(selection().isSelected('b')).toBe(false);
    expect(selection().isSomeSelected).toBe(true);
    expect(selection().isAllSelected).toBe(false);

    act(({ toggle }) => toggle('c'));
    expect(selection().selectedIds).toEqual(['a']);
  });

  it('toggles all: some selected become all, all become none', () => {
    const { selection, act } = setup();
    act(({ toggle }) => toggle('b'));
    act(({ toggleAll }) => toggleAll());
    expect(selection().selectedIds).toEqual(IDS);
    expect(selection().isAllSelected).toBe(true);
    expect(selection().isSomeSelected).toBe(false);

    act(({ toggleAll }) => toggleAll());
    expect(selection().selectedIds).toEqual([]);

    act(({ toggleAll }) => toggleAll());
    act(({ clear }) => clear());
    expect(selection().selectedIds).toEqual([]);
  });

  it('a range goes from the last toggled row, either way, and follows the toggled one', () => {
    const { selection, act } = setup();
    act(({ toggle }) => toggle('d'));
    act(({ toggle }) => toggle('b', true));
    expect(selection().selectedIds).toEqual(['b', 'c', 'd']);

    // `c` is selected: the range from `b` to it is unselected
    act(({ toggle }) => toggle('c', true));
    expect(selection().selectedIds).toEqual(['d']);
  });

  it('a range without a start is the row itself', () => {
    const { selection, act } = setup();
    act(({ toggle }) => toggle('c', true));

    expect(selection().selectedIds).toEqual(['c']);
  });

  it('an id that left the list is not selected when it comes back', () => {
    const { selection, act, show } = setup();
    act(({ toggleAll }) => toggleAll());
    show(['a', 'b', 'f']);
    expect(selection().selectedIds).toEqual(['a', 'b']);
    expect(selection().isAllSelected).toBe(false);

    show(IDS);
    expect(selection().selectedIds).toEqual(['a', 'b']);
  });

  it('an empty list has nothing selected, not everything', () => {
    const { selection } = setup([]);

    expect(selection().isAllSelected).toBe(false);
  });
});
