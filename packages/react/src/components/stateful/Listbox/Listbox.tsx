'use client';

import { MENU__CLASS_NAME_CONFIG } from '@mainset/ui-core';
import React from 'react';

import { KeyboardKey } from '../../../elements/KeyboardKey/index.mjs';
import type {
  ListboxEntry,
  ListboxGroup,
  ListboxRowOption,
} from './useListbox.mjs';

const { baseClass: MENU } = MENU__CLASS_NAME_CONFIG;

const OPTION_SELECTOR = '[role="option"]';

/** Scrolls {container} (never the page around it) just enough to show {row} */
function revealRow(container: HTMLElement, row: HTMLElement, isFirst: boolean) {
  const padding = parseFloat(getComputedStyle(container).paddingTop) || 0;
  const start = row.offsetTop - padding;
  const end = row.offsetTop + row.offsetHeight + padding;

  // NOTE: up to the very start for the first row, whose group label is above it
  if (isFirst) container.scrollTop = 0;
  else if (start < container.scrollTop) container.scrollTop = start;
  else if (end > container.scrollTop + container.clientHeight) {
    container.scrollTop = end - container.clientHeight;
  }
}

interface ListboxRowProps {
  id: string;
  option: ListboxRowOption;
  isActive: boolean;
  isSelected: boolean;
  hasCheckMark: boolean;
  linkAs: React.ElementType;
}

// NOTE: memoized, so moving through a thousand rows renders two of them
const ListboxRow = React.memo(
  ({
    id,
    option,
    isActive,
    isSelected,
    hasCheckMark,
    linkAs,
  }: ListboxRowProps) => {
    const Row = option.href === undefined ? 'div' : linkAs;

    return (
      <Row
        role="option"
        id={id}
        className={`${MENU}__item`}
        aria-selected={isSelected}
        aria-disabled={option.isDisabled || undefined}
        data-active={isActive || undefined}
        // NOTE: a link that isn't a Tab stop: the focus stays in the input
        {...(option.href !== undefined && { href: option.href, tabIndex: -1 })}
      >
        {option.icon}
        <span className={`${MENU}__item-text`}>
          {option.label}
          {option.description && (
            <span className={`${MENU}__item-description`}>
              {option.description}
            </span>
          )}
        </span>
        {option.shortcut && (
          <span className={`${MENU}__item-shortcut`}>
            {option.shortcut.map((shortcutKey, index) => (
              <KeyboardKey key={`${index}-${shortcutKey}`}>
                {shortcutKey}
              </KeyboardKey>
            ))}
          </span>
        )}
        {hasCheckMark && (
          <svg
            className={`${MENU}__item-indicator`}
            viewBox="0 0 16 16"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M3.75 8.25l2.75 2.75 5.75-6" />
          </svg>
        )}
      </Row>
    );
  },
);
ListboxRow.displayName = 'ListboxRow';

type ListboxProps<T extends ListboxRowOption> = Omit<
  React.ComponentPropsWithRef<'div'>,
  'onSelect'
> & {
  id: string;
  groups: ListboxGroup<T>[];
  active: ListboxEntry<T> | undefined;
  onActiveChange: (key: string) => void;
  onSelect: (option: T, event: React.MouseEvent) => void;
  /** The chosen ones, with a check mark; without it nothing is chosen, only the active row is */
  selectedKeys?: ReadonlySet<string> | undefined;
  /** What the rows with an `href` are @default 'a' */
  linkAs?: React.ElementType | undefined;
  /** The element that scrolls: the panel around it */
  scrollRef: React.RefObject<HTMLElement | null>;
  /** Whether it's laid out where it will stay, so the active row can be scrolled to */
  isPlaced: boolean;
};

/**
 * The rows of a `useListbox()`, in their groups. The pointer moves the active row, as the arrow
 * keys do; a click selects.
 */
function Listbox<T extends ListboxRowOption>({
  id,
  groups,
  active,
  onActiveChange,
  onSelect,
  selectedKeys,
  linkAs = 'a',
  scrollRef,
  isPlaced,
  ...props
}: ListboxProps<T>) {
  const isMovedByPointerRef = React.useRef(false);
  const activeId = active?.id;
  const firstId = groups[0]?.entries[0]?.id;

  React.useLayoutEffect(() => {
    // NOTE: a row under the pointer is in view already, scrolling it would pull it away
    const isMovedByPointer = isMovedByPointerRef.current;
    isMovedByPointerRef.current = false;
    const row = activeId && document.getElementById(activeId);
    if (!isPlaced || isMovedByPointer || !scrollRef.current || !row) return;

    revealRow(scrollRef.current, row, activeId === firstId);
  }, [activeId, firstId, isPlaced, scrollRef]);

  const findEntry = (target: EventTarget) => {
    const row = (target as Element).closest(OPTION_SELECTOR);
    const entry =
      row &&
      groups
        .flatMap((group) => group.entries)
        .find((candidate) => candidate.id === row.id);

    return entry && !entry.option.isDisabled ? entry : undefined;
  };

  return (
    <div
      role="listbox"
      id={id}
      {...props}
      onPointerMove={(event) => {
        // NOTE: scrolling by the arrow keys moves the rows under a resting pointer, and the
        // browser reports that as a move too, of no distance
        if (!event.movementX && !event.movementY) return;

        const entry = findEntry(event.target);
        if (!entry || entry.id === activeId) return;
        isMovedByPointerRef.current = true;
        onActiveChange(entry.key);
      }}
      onClick={(event) => {
        const entry = findEntry(event.target);
        if (entry) onSelect(entry.option, event);
      }}
    >
      {groups.map((group, index) => {
        const rows = group.entries.map((entry) => {
          const isActive = entry.id === activeId;
          const isChosen = selectedKeys?.has(entry.key) ?? false;

          return (
            <ListboxRow
              key={entry.key}
              id={entry.id}
              option={entry.option}
              isActive={isActive}
              isSelected={selectedKeys ? isChosen : isActive}
              hasCheckMark={isChosen}
              linkAs={linkAs}
            />
          );
        });
        if (!group.label) return rows;

        const labelId = `${id}-group-${index}`;
        return (
          <div key={group.label} role="group" aria-labelledby={labelId}>
            <div
              id={labelId}
              className={`${MENU}__group-label`}
              aria-hidden="true"
            >
              {group.label}
            </div>
            {rows}
          </div>
        );
      })}
    </div>
  );
}

export { Listbox };
export type { ListboxProps };
