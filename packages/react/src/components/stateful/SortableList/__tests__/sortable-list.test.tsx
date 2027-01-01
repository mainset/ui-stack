// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  allByRole,
  at,
  byRole,
  pointerDown,
  press,
  render,
} from '../../../../../test/dom.js';
import { SortableList } from '../index.mjs';

let unmount: () => void = () => undefined;
afterEach(() => unmount());

interface Stage {
  id: string;
  name: string;
}

const STAGES: Stage[] = ['Draft', 'Review', 'Sent'].map((name) => ({
  id: name.toLowerCase(),
  name,
}));

const onReorder = vi.fn();
afterEach(() => onReorder.mockReset());

function Stages(
  props: Partial<React.ComponentProps<typeof SortableList<Stage>>>,
) {
  const [stages, setStages] = React.useState(STAGES);

  return (
    <SortableList
      aria-label="Stages"
      srtItems={stages}
      srtGetId={(stage) => stage.id}
      srtGetLabel={(stage) => stage.name}
      srtOnReorder={(next) => {
        onReorder(next.map(({ name }) => name));
        setStages(next);
      }}
      {...props}
    >
      {(stage, { index }) => (
        <>
          <SortableList.Handle />
          <b>{`${index + 1} ${stage.name}`}</b>
        </>
      )}
    </SortableList>
  );
}

const rows = () => [
  ...document.querySelectorAll<HTMLElement>('.ms-sortable-list__item'),
];
const texts = () => rows().map((row) => row.textContent);
const handleOf = (name: string) =>
  document.querySelector<HTMLElement>(`[aria-label="Move ${name}"]`)!;

/** A drag event, with the data store jsdom doesn't have */
function drag(type: string, target: Element, relatedTarget?: Element) {
  const dataTransfer = {
    setData: vi.fn(),
    effectAllowed: 'none',
    dropEffect: 'none',
  };
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    relatedTarget: relatedTarget ?? null,
  });
  Object.assign(event, { dataTransfer });
  React.act(() => {
    target.dispatchEvent(event);
  });

  return { event, dataTransfer };
}

describe('SortableList', () => {
  it('is a named list, with a handle named after each item', () => {
    ({ unmount } = render(<Stages className="own" id="stages" />));

    const list = byRole('list')!;
    expect(list.getAttribute('aria-label')).toBe('Stages');
    expect(list.parentElement!.className).toBe('own ms-sortable-list');
    expect(list.parentElement!.id).toBe('stages');
    expect(
      allByRole('button').map((handle) => handle.getAttribute('aria-label')),
    ).toEqual(['Move Draft', 'Move Review', 'Move Sent']);
    expect(at(allByRole('button'), 0).tabIndex).toBe(0);
    expect(byRole('status')!.textContent).toBe('');
  });

  it('the arrow keys move an item, which keeps the focus and says where it is', () => {
    ({ unmount } = render(<Stages />));
    const handle = handleOf('Draft');
    React.act(() => handle.focus());

    expect(press(handle, 'ArrowDown').defaultPrevented).toBe(true);
    expect(texts()).toEqual(['1 Review', '2 Draft', '3 Sent']);
    expect(document.activeElement).toBe(handle);
    expect(byRole('status')!.textContent).toBe('Draft: 2 of 3');

    press(handle, 'ArrowDown');
    press(handle, 'ArrowUp');
    expect(texts()).toEqual(['1 Review', '2 Draft', '3 Sent']);
    expect(document.activeElement).toBe(handle);
  });

  it('stops at both ends, and leaves other keys alone', () => {
    ({ unmount } = render(<Stages />));

    press(handleOf('Draft'), 'ArrowUp');
    press(handleOf('Sent'), 'ArrowDown');
    expect(press(handleOf('Sent'), 'Tab').defaultPrevented).toBe(false);
    expect(onReorder).not.toHaveBeenCalled();
  });

  it('its texts can be translated', () => {
    ({ unmount } = render(
      <Stages
        srtGetHandleLabel={(label) => `${label} verschieben`}
        srtGetMovedLabel={(label, position, count) =>
          `${label}: Platz ${position} von ${count}`
        }
      />,
    ));
    const handle = at(allByRole('button'), 2);
    expect(handle.getAttribute('aria-label')).toBe('Sent verschieben');

    press(handle, 'ArrowUp');
    expect(byRole('status')!.textContent).toBe('Sent: Platz 2 von 3');
  });

  it('an item can be dragged only while its handle is pressed', () => {
    ({ unmount } = render(<Stages />));
    const [draft, review] = rows();

    pointerDown(review!.querySelector('b')!);
    expect(review!.draggable).toBe(false);

    pointerDown(handleOf('Review'));
    expect(review!.draggable).toBe(true);
    expect(draft!.draggable).toBe(false);

    // NOTE: released anywhere
    React.act(() => {
      document.body.dispatchEvent(
        new MouseEvent('pointerup', { bubbles: true }),
      );
    });
    expect(review!.draggable).toBe(false);
  });

  it('a dragged item takes the place it is dropped on, a line shows on which side', () => {
    ({ unmount } = render(<Stages />));
    const [draft, review, sent] = rows();
    const dropLines = () => rows().map((row) => row.getAttribute('data-drop'));

    pointerDown(handleOf('Draft'));
    const { dataTransfer } = drag('dragstart', draft!);
    // NOTE: never as text, which a field would take
    expect(dataTransfer.setData.mock.calls).toEqual([
      ['application/x-ms-sortable-list', '0'],
    ]);
    expect(draft!.getAttribute('data-state')).toBe('dragging');

    expect(drag('dragover', review!).event.defaultPrevented).toBe(true);
    expect(dropLines()).toEqual([null, 'after', null]);

    // Shown as soon as it gets there
    drag('dragenter', sent!.querySelector('b')!);
    drag('dragleave', review!, sent!);
    expect(dropLines()).toEqual([null, null, 'after']);

    // In the gap between two items: still on the last one
    drag('dragover', byRole('list')!);
    drag('drop', byRole('list')!);
    expect(onReorder.mock.calls).toEqual([[['Review', 'Sent', 'Draft']]]);
    expect(byRole('status')!.textContent).toBe('Draft: 3 of 3');
    expect(dropLines()).toEqual([null, null, null]);
    expect(rows().some((row) => row.hasAttribute('data-state'))).toBe(false);

    // And up: before the item it's over
    pointerDown(handleOf('Draft'));
    drag('dragstart', at(rows(), 2));
    drag('dragover', at(rows(), 1));
    expect(dropLines()).toEqual([null, 'before', null]);
  });

  it('nothing moves when it is dropped outside, or where it was', () => {
    ({ unmount } = render(<Stages />));
    const [draft, review] = rows();

    drag('dragstart', draft!);
    drag('dragover', review!);
    drag('dragleave', review!, document.body);
    expect(review!.hasAttribute('data-drop')).toBe(false);
    drag('dragend', draft!);

    drag('dragstart', draft!);
    drag('dragover', draft!);
    drag('drop', draft!);
    expect(onReorder).not.toHaveBeenCalled();
  });

  it('nothing moves when it is dropped before it was over an item', () => {
    ({ unmount } = render(<Stages />));

    drag('dragstart', at(rows(), 0));
    drag('drop', byRole('list')!);
    expect(onReorder).not.toHaveBeenCalled();
    expect(at(rows(), 0).hasAttribute('data-state')).toBe(false);
  });

  it('scrolls a moved item into view, as it may have left the box', () => {
    const scrollIntoView = vi.fn();
    // NOTE: jsdom has no layout, so no such method
    Object.assign(Element.prototype, { scrollIntoView });
    try {
      ({ unmount } = render(<Stages />));
      press(handleOf('Draft'), 'ArrowDown');
      expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({
        block: 'nearest',
      });
      expect(scrollIntoView.mock.contexts[0]).toBe(handleOf('Draft'));
    } finally {
      Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
    }
  });

  it('a handle that handles an event itself keeps the list out of it', () => {
    const prevent = (event: React.SyntheticEvent) => event.preventDefault();
    ({ unmount } = render(
      <SortableList
        aria-label="Stages"
        srtItems={STAGES}
        srtGetId={(stage) => stage.id}
        srtGetLabel={(stage) => stage.name}
        srtOnReorder={onReorder}
      >
        {() => (
          <SortableList.Handle onKeyDown={prevent} onPointerDown={prevent} />
        )}
      </SortableList>,
    ));

    press(handleOf('Draft'), 'ArrowDown');
    expect(onReorder).not.toHaveBeenCalled();
    pointerDown(handleOf('Draft'));
    expect(at(rows(), 0).draggable).toBe(false);
  });

  it('something else dragged over it is not its business', () => {
    ({ unmount } = render(<Stages />));

    expect(drag('dragover', at(rows(), 0)).event.defaultPrevented).toBe(false);
    expect(drag('drop', at(rows(), 0)).event.defaultPrevented).toBe(false);
    expect(onReorder).not.toHaveBeenCalled();
  });

  it('an item of a list inside it moves in that list only', () => {
    const onOuterReorder = vi.fn();
    ({ unmount } = render(
      <SortableList
        srtItems={['First', 'Second']}
        srtGetId={(group) => group}
        srtGetLabel={(group) => group}
        srtOnReorder={onOuterReorder}
      >
        {(group) => (
          <>
            <SortableList.Handle />
            {group === 'First' && <Stages />}
          </>
        )}
      </SortableList>,
    ));
    const inner = document.querySelector(
      '.ms-sortable-list .ms-sortable-list',
    )!;
    const [draft, review] = inner.querySelectorAll<HTMLElement>('li');
    const outerItem = inner.closest<HTMLElement>('li')!;

    pointerDown(handleOf('Draft'));
    expect(draft!.draggable).toBe(true);
    expect(outerItem.draggable).toBe(false);

    drag('dragstart', draft!);
    expect(outerItem.hasAttribute('data-state')).toBe(false);
    drag('dragover', review!);
    drag('drop', review!);
    expect(onReorder.mock.calls).toEqual([[['Review', 'Draft', 'Sent']]]);
    expect(onOuterReorder).not.toHaveBeenCalled();
  });

  it('a handle needs its list', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<SortableList.Handle />)).toThrow(
      '<SortableList.Handle> must be used within a <SortableList>',
    );
    vi.restoreAllMocks();
  });
});
