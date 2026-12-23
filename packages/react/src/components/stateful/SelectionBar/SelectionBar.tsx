'use client';

import { SELECTION_BAR__CLASS_NAME_CONFIG, cnx } from '@mainset/ui-core';
import React from 'react';

import { mergeRefs } from '../../../elements/utils/index.mjs';
import { CloseButton } from '../../stateless/CloseButton/index.mjs';

const { baseClass: SELECTION_BAR } = SELECTION_BAR__CLASS_NAME_CONFIG;

type SelectionBarProps = React.ComponentPropsWithRef<'div'> & {
  /** How many are selected: with none there's no bar */
  slbCount: number;
  /** Says how many; the bar's accessible name too @default (count) => `${count} selected` */
  slbGetLabel?: ((count: number) => string) | undefined;
  /** Clears the selection; without it there's no button for it */
  slbOnClear?: (() => void) | undefined;
  /** @default 'Clear the selection' */
  slbClearLabel?: string | undefined;
  /** The actions, `Button`s of size `sm` */
  children?: React.ReactNode;
};

const defaultLabel = (count: number) => `${count} selected`;

/**
 * What to do with the selected rows of a list: how many there are, and the actions, on a panel
 * at the bottom of the viewport. Always render it, after the list and in the same parent: it shows
 * when something is selected, and leaves with the list when that is scrolled away. How many are
 * selected is announced politely.
 *
 * @example
 * <SelectionBar slbCount={selection.selectedIds.length} slbOnClear={selection.clear}>
 *   <Button btnSize="sm" onClick={sendReminders}>Send a reminder</Button>
 * </SelectionBar>
 */
function SelectionBar({
  slbCount,
  slbGetLabel = defaultLabel,
  slbOnClear,
  slbClearLabel = 'Clear the selection',
  children,
  className,
  ref,
  onFocus,
  onBlur,
  ...props
}: SelectionBarProps) {
  const countId = React.useId();
  const barRef = React.useRef<HTMLDivElement | null>(null);
  const hasFocusRef = React.useRef(false);
  const isOpen = slbCount > 0;

  // NOTE: the button that emptied the selection leaves the page with the focus on it: the empty
  // bar takes it, so the next Tab goes on from here instead of the top of the page
  React.useEffect(() => {
    if (!isOpen && hasFocusRef.current) {
      barRef.current?.focus({ preventScroll: true });
    }
  }, [isOpen]);

  const setRef = React.useMemo(() => mergeRefs(barRef, ref), [ref]);

  return (
    // NOTE: a group, not a toolbar: a toolbar is one Tab stop with arrow keys inside, which a few
    // buttons don't need and nobody expects of them
    <div
      role={isOpen ? 'group' : undefined}
      aria-labelledby={isOpen ? countId : undefined}
      tabIndex={-1}
      data-state={isOpen ? 'open' : 'closed'}
      className={cnx(className, SELECTION_BAR)}
      ref={setRef}
      onFocus={(event) => {
        hasFocusRef.current = true;
        onFocus?.(event);
      }}
      onBlur={(event) => {
        hasFocusRef.current = false;
        onBlur?.(event);
      }}
      {...props}
    >
      <div className={`${SELECTION_BAR}__summary`}>
        <span id={countId} role="status" className={`${SELECTION_BAR}__count`}>
          {isOpen && slbGetLabel(slbCount)}
        </span>
        {isOpen && slbOnClear && (
          <CloseButton
            btnSize="sm"
            aria-label={slbClearLabel}
            onClick={slbOnClear}
          />
        )}
      </div>
      {isOpen && children && (
        <div className={`${SELECTION_BAR}__actions`}>{children}</div>
      )}
    </div>
  );
}

export { SelectionBar };
export type { SelectionBarProps };
