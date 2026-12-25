'use client';

import { SORTABLE_LIST__CLASS_NAME_CONFIG, cnx } from '@mainset/ui-core';
import React from 'react';

import { VisuallyHidden } from '../../../elements/VisuallyHidden/index.mjs';

const { baseClass: SORTABLE_LIST } = SORTABLE_LIST__CLASS_NAME_CONFIG;

// NOTE: a type of its own: as `text/plain`, a drop on a text field would write into it
const DRAG__DATA_TYPE = 'application/x-ms-sortable-list';

interface SortableListItemContextValue {
  handleLabel: string;
  /** The handle is pressed: its item can be dragged until it's released */
  onGrab: () => void;
  onMoveByKey: (offset: 1 | -1, handle: HTMLElement) => void;
}

const SortableListItemContext =
  React.createContext<SortableListItemContextValue | null>(null);

interface SortableListItemState {
  index: number;
  isDragging: boolean;
}

type SortableListProps<T> = Omit<
  React.ComponentPropsWithRef<'div'>,
  'children'
> & {
  srtItems: readonly T[];
  /** A key of the item that stays with it when it moves, never its index */
  srtGetId: (item: T) => React.Key;
  /** The item's name, in the name of its handle and in what is announced */
  srtGetLabel: (item: T, index: number) => string;
  /** All the items in their new order: the list keeps none of its own */
  srtOnReorder: (items: T[]) => void;
  /** The handle's name @default (label) => `Move ${label}` */
  srtGetHandleLabel?: ((label: string) => string) | undefined;
  /** Announced after a move @default (label, position, count) => `${label}: ${position} of ${count}` */
  srtGetMovedLabel?:
    ((label: string, position: number, count: number) => string) | undefined;
  /** What's in an item, a `SortableList.Handle` somewhere in it */
  children: (item: T, state: SortableListItemState) => React.ReactNode;
};

const defaultHandleLabel = (label: string) => `Move ${label}`;
const defaultMovedLabel = (label: string, position: number, count: number) =>
  `${label}: ${position} of ${count}`;

function moveItem<T>(items: readonly T[], fromIndex: number, toIndex: number) {
  const next = [...items];
  next.splice(toIndex, 0, ...next.splice(fromIndex, 1));

  return next;
}

/**
 * A list that people put in order: by dragging an item by its handle, or with the arrow keys on it.
 * You keep the items and place the handle; only it starts a drag, so the text in an item can still
 * be selected and its fields still work. Where an item went is announced politely.
 *
 * @example
 * <SortableList
 *   aria-label="Stages"
 *   srtItems={stages}
 *   srtGetId={(stage) => stage.id}
 *   srtGetLabel={(stage) => stage.name}
 *   srtOnReorder={setStages}
 * >
 *   {(stage) => (
 *     <HStack>
 *       <SortableList.Handle />
 *       {stage.name}
 *     </HStack>
 *   )}
 * </SortableList>
 */
function SortableListRoot<T>({
  srtItems,
  srtGetId,
  srtGetLabel,
  srtOnReorder,
  srtGetHandleLabel = defaultHandleLabel,
  srtGetMovedLabel = defaultMovedLabel,
  children,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  ...props
}: SortableListProps<T>) {
  const [grabbedIndex, setGrabbedIndex] = React.useState<number | null>(null);
  // `toIndex`: the place it would take, `null` while it's not over the list
  const [drag, setDrag] = React.useState<{
    fromIndex: number;
    toIndex: number | null;
  } | null>(null);
  const [status, setStatus] = React.useState('');
  const movedHandleRef = React.useRef<HTMLElement | null>(null);

  // NOTE: on the document: the pointer may have left the handle by the time it's released
  React.useEffect(() => {
    if (grabbedIndex === null) return;

    const release = () => setGrabbedIndex(null);
    document.addEventListener('pointerup', release);
    document.addEventListener('pointercancel', release);

    return () => {
      document.removeEventListener('pointerup', release);
      document.removeEventListener('pointercancel', release);
    };
  }, [grabbedIndex]);

  // NOTE: the focus moves along with an item, the scroll position doesn't
  React.useEffect(() => {
    const handle = movedHandleRef.current;
    movedHandleRef.current = null;
    // NOTE: DOM implementations without a layout (jsdom) don't have it
    if (handle && 'scrollIntoView' in handle)
      handle.scrollIntoView({ block: 'nearest' });
  });

  const move = (fromIndex: number, toIndex: number) => {
    if (toIndex === fromIndex || toIndex < 0 || toIndex >= srtItems.length)
      return;

    const label = srtGetLabel(srtItems[fromIndex] as T, fromIndex);
    srtOnReorder(moveItem(srtItems, fromIndex, toIndex));
    setStatus(srtGetMovedLabel(label, toIndex + 1, srtItems.length));
  };

  const endDrag = () => {
    setGrabbedIndex(null);
    setDrag(null);
  };

  // NOTE: on the list, not on its items: a drop in the gap between two of them counts too
  const handleDragOver = (event: React.DragEvent<HTMLUListElement>) => {
    if (!drag) return;

    // NOTE: a place to drop on, which nothing is by default
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    const overIndex = [...event.currentTarget.children].findIndex((item) =>
      item.contains(event.target as Node),
    );
    if (overIndex >= 0 && overIndex !== drag.toIndex)
      setDrag({ ...drag, toIndex: overIndex });
  };

  const handleDragLeave = (event: React.DragEvent<HTMLUListElement>) => {
    if (drag && !event.currentTarget.contains(event.relatedTarget as Node))
      setDrag({ ...drag, toIndex: null });
  };

  const handleDrop = (event: React.DragEvent<HTMLUListElement>) => {
    if (!drag) return;

    event.preventDefault();
    if (drag.toIndex !== null) move(drag.fromIndex, drag.toIndex);
    endDrag();
  };

  const dropSideOf = (index: number) => {
    if (!drag || drag.toIndex !== index || drag.fromIndex === index)
      return undefined;

    return drag.fromIndex < index ? 'after' : 'before';
  };

  return (
    <div className={cnx(className, SORTABLE_LIST)} {...props}>
      <ul
        // NOTE: Safari takes a list without markers for no list
        role="list"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        className={`${SORTABLE_LIST}__items`}
        // NOTE: both: over a new item a browser sends `dragenter`, and `dragover` only some time later
        onDragEnter={handleDragOver}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {srtItems.map((item, index) => {
          const isDragging = drag?.fromIndex === index;

          return (
            <li
              key={srtGetId(item)}
              className={`${SORTABLE_LIST}__item`}
              draggable={isDragging || grabbedIndex === index}
              data-state={isDragging ? 'dragging' : undefined}
              data-drop={dropSideOf(index)}
              onDragStart={(event) => {
                // NOTE: not a link inside it, nor an item of a list inside it
                if (event.target !== event.currentTarget) return;

                event.dataTransfer.effectAllowed = 'move';
                // NOTE: Firefox starts no drag without any data
                event.dataTransfer.setData(DRAG__DATA_TYPE, String(index));
                setDrag({ fromIndex: index, toIndex: null });
              }}
              onDragEnd={endDrag}
            >
              <SortableListItemContext.Provider
                value={{
                  handleLabel: srtGetHandleLabel(srtGetLabel(item, index)),
                  onGrab: () => setGrabbedIndex(index),
                  onMoveByKey(offset, handle) {
                    movedHandleRef.current = handle;
                    move(index, index + offset);
                  },
                }}
              >
                {children(item, { index, isDragging })}
              </SortableListItemContext.Provider>
            </li>
          );
        })}
      </ul>
      <VisuallyHidden role="status">{status}</VisuallyHidden>
    </div>
  );
}

type SortableListHandleProps = React.ComponentPropsWithRef<'span'>;

/** Drags its item, and moves it with the Up / Down keys; `children` replace the grip icon */
function SortableListHandle({
  children,
  className,
  onPointerDown,
  onKeyDown,
  ...props
}: SortableListHandleProps) {
  const item = React.useContext(SortableListItemContext);

  if (!item) {
    throw new Error(
      '<SortableList.Handle> must be used within a <SortableList>',
    );
  }

  return (
    // NOTE: not a `<button>`: Firefox starts no drag from one
    <span
      role="button"
      tabIndex={0}
      aria-label={item.handleLabel}
      aria-keyshortcuts="ArrowUp ArrowDown"
      className={cnx(className, `${SORTABLE_LIST}__handle`)}
      {...props}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (!event.defaultPrevented && event.button === 0) item.onGrab();
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;

        event.preventDefault();
        item.onMoveByKey(event.key === 'ArrowUp' ? -1 : 1, event.currentTarget);
      }}
    >
      {children ?? (
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          focusable="false"
          fill="currentColor"
        >
          <path d="M5 3.25a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 0 0-2.5 0ZM8.5 3.25a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 0 0-2.5 0ZM5 8a1.25 1.25 0 1 0 2.5 0A1.25 1.25 0 0 0 5 8ZM8.5 8A1.25 1.25 0 1 0 11 8a1.25 1.25 0 0 0-2.5 0ZM5 12.75a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 0 0-2.5 0ZM8.5 12.75a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 0 0-2.5 0Z" />
        </svg>
      )}
    </span>
  );
}

const SortableList = Object.assign(SortableListRoot, {
  Handle: SortableListHandle,
});

export { SortableList };
export type {
  SortableListHandleProps,
  SortableListItemState,
  SortableListProps,
};
