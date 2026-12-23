'use client';

import type React from 'react';

import type { ListboxEntry, ListboxMoveKey } from '../Listbox/index.mjs';
import { isComposing } from '../utils/is-composing.mjs';
import { isCharacterKey, useTypeahead } from '../utils/use-typeahead.mjs';
import type { ComboboxControl, ComboboxOption } from './combobox.types.mjs';

type ComboboxKeyEvent = React.KeyboardEvent<ComboboxControl>;

/** The keys of a combobox (WAI-ARIA APG: editable, or select-only when nothing can be typed) */
function useComboboxKeyboard({
  isOpen,
  isEditable,
  isSearchable,
  isMultiple,
  isClearable,
  query,
  values,
  setValues,
  listbox,
  open,
  close,
  choose,
  onKeyDown,
}: {
  isOpen: boolean;
  isEditable: boolean;
  isSearchable: boolean;
  isMultiple: boolean;
  isClearable: boolean;
  query: string;
  values: readonly string[];
  setValues: (values: string[]) => void;
  listbox: {
    entries: ListboxEntry<ComboboxOption>[];
    active: ListboxEntry<ComboboxOption> | undefined;
    setActiveKey: (key: string) => void;
    move: (key: ListboxMoveKey) => void;
  };
  open: () => void;
  close: () => void;
  choose: (option: ComboboxOption) => void;
  onKeyDown: React.KeyboardEventHandler<HTMLInputElement> | undefined;
}) {
  const findByTyping = useTypeahead();
  const hasValue = values.length > 0;

  const chooseActive = () => {
    if (listbox.active) choose(listbox.active.option);
  };

  const handleArrow = (event: ComboboxKeyEvent) => {
    const isUp = event.key === 'ArrowUp';

    if (!isOpen) {
      open();
      // Up from nothing chosen: the last option
      if (isUp && !hasValue) listbox.move('End');
    } else if (!event.altKey) listbox.move(isUp ? 'ArrowUp' : 'ArrowDown');
    else if (isUp) close();
    return true;
  };

  const handleHomeEnd = (event: ComboboxKeyEvent) => {
    // NOTE: with a modifier it moves in the text, or selects it
    if (!isOpen || event.shiftKey || event.ctrlKey || event.metaKey) {
      return false;
    }

    listbox.move(event.key === 'Home' ? 'Home' : 'End');
    return true;
  };

  // A custom select has nothing to type in: letters jump to an option, Space opens and chooses
  const handleCharacter = (event: ComboboxKeyEvent) => {
    if (isSearchable || !isCharacterKey(event)) return false;

    if (event.key === ' ') {
      if (isOpen) chooseActive();
      else open();
      return true;
    }

    const { entries, active } = listbox;
    const found = findByTyping(
      event.key,
      entries,
      active && (isOpen || hasValue) ? entries.indexOf(active) : -1,
      (entry) => entry.option.label,
    );
    if (!isOpen) open();
    if (found) listbox.setActiveKey(found.key);
    return true;
  };

  // Whether the key was ours; else the browser does what it does with it
  const keyActions: Record<
    string,
    ((event: ComboboxKeyEvent) => boolean) | undefined
  > = {
    ArrowDown: handleArrow,
    ArrowUp: handleArrow,
    Home: handleHomeEnd,
    End: handleHomeEnd,
    Enter() {
      // NOTE: closed, it submits the form (or opens the custom select, a button)
      if (isOpen) chooseActive();
      return isOpen;
    },
    Escape() {
      // NOTE: only when there was something to do, or a dialog around it would never close
      if (isOpen) close();
      else if (isClearable && hasValue) setValues([]);
      else return false;
      return true;
    },
    Backspace(event) {
      // NOTE: not while the key is held down to erase the text
      if (!isMultiple || query || !hasValue || event.repeat) return false;
      setValues(values.slice(0, -1));
      return true;
    },
    Tab() {
      close();
      return false;
    },
  };

  return (event: ComboboxKeyEvent) => {
    onKeyDown?.(event as React.KeyboardEvent<HTMLInputElement>);
    if (event.defaultPrevented || !isEditable || isComposing(event)) return;

    const handleKey = keyActions[event.key] ?? handleCharacter;
    if (handleKey(event)) event.preventDefault();
  };
}

export { useComboboxKeyboard };
