'use client';

import {
  COMBOBOX__CLASS_NAME_CONFIG,
  MENU__CLASS_NAME_CONFIG,
  POPOVER__CLASS_NAME_CONFIG,
  cnx,
} from '@mainset/ui-core';
import React from 'react';

import { mergeRefs } from '../../../elements/utils/index.mjs';
import type { ListboxOption, ListboxProps } from '../Listbox/index.mjs';
import { Listbox } from '../Listbox/index.mjs';
import { useFloatingPosition } from '../utils/use-floating-position.mjs';

const { baseClass: COMBOBOX } = COMBOBOX__CLASS_NAME_CONFIG;
const { baseClass: MENU } = MENU__CLASS_NAME_CONFIG;
const { baseClass: POPOVER } = POPOVER__CLASS_NAME_CONFIG;

type ComboboxPopupProps<T extends ListboxOption> = Omit<
  ListboxProps<T>,
  'scrollRef' | 'isPlaced'
> & {
  state: 'open' | 'closed';
  popupRef: React.RefObject<HTMLDivElement | null>;
  fieldRef: React.RefObject<HTMLDivElement | null>;
  /** Shown under the rows, or instead of them: "No results", "Loading…" */
  message: string | undefined;
};

/** The panel under the field (or above it, where there's more room) with the options */
function ComboboxPopup<T extends ListboxOption>({
  state,
  popupRef,
  fieldRef,
  message,
  ...listboxProps
}: ComboboxPopupProps<T>) {
  const isOpen = state === 'open';
  const [side, setSide] = React.useState<'top' | 'bottom'>('bottom');
  const { refs, placement, isPositioned, floatingStyles } = useFloatingPosition(
    { isOpen, side, align: 'start', distance: 4 },
  );

  React.useLayoutEffect(() => {
    refs.setReference(fieldRef.current);
  }, [refs, fieldRef]);

  // Above the field once, it stays there: a list that gets shorter as one types would fit under
  // it again, and jump
  React.useLayoutEffect(() => {
    setSide(placement.startsWith('top') ? 'top' : 'bottom');
  }, [placement]);

  const setPopupRef = React.useMemo(
    () => mergeRefs<HTMLDivElement>(popupRef, refs.setFloating),
    [popupRef, refs.setFloating],
  );

  // NOTE: while it closes it keeps the rows it had: the search is over by then, and all of them
  // would come back for the time of the exit animation
  const list = (
    <>
      <Listbox {...listboxProps} scrollRef={popupRef} isPlaced={isPositioned} />
      {message && <p className={`${MENU}__message`}>{message}</p>}
    </>
  );
  const openListRef = React.useRef(list);
  React.useLayoutEffect(() => {
    if (isOpen) openListRef.current = list;
  });

  return (
    <div
      ref={setPopupRef}
      // NOTE: a browser makes a scrolling element without focusable content a Tab stop of its own
      tabIndex={-1}
      data-state={state}
      data-placement={placement}
      className={cnx(POPOVER, MENU, `${COMBOBOX}__popup`)}
      style={floatingStyles}
      // NOTE: a press on it leaves the focus in the field
      onMouseDown={(event) => event.preventDefault()}
    >
      {isOpen ? list : openListRef.current}
    </div>
  );
}

export { ComboboxPopup };
