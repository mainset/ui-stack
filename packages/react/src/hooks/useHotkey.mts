'use client';

import React from 'react';

import { isComposing } from '../elements/utils/index.mjs';

type HotkeyModifier = 'mod' | 'ctrl' | 'meta' | 'alt' | 'shift';

const APPLE_PLATFORM_RE = /mac|iphone|ipad|ipod/i;
const LATIN_LETTER_RE = /^[a-z]$/;
const LETTER_OR_DIGIT_RE = /^[\p{L}\d]$/u;
const TYPING_FIELD_SELECTOR =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

/** Whether {event} is the {hotkey}: its key with exactly its modifiers */
function matchesHotkey(event: KeyboardEvent, hotkey: string) {
  const parts = hotkey.toLowerCase().split('+');
  const has = (modifier: HotkeyModifier) => parts.includes(modifier);
  const key = parts[parts.length - 1]!;
  const eventKey = event.key.toLowerCase();

  // NOTE: with a layout of another script (Ukrainian) the K key types `л`: then by its place
  const isKey =
    eventKey === key ||
    (LATIN_LETTER_RE.test(key) &&
      !LATIN_LETTER_RE.test(eventKey) &&
      event.code === `Key${key.toUpperCase()}`);

  // `mod`: ⌘ on Apple's systems, Ctrl elsewhere
  const isApple = APPLE_PLATFORM_RE.test(navigator.platform);
  // NOTE: `?` is typed with Shift on one layout and without it on another
  const isShiftFree = key.length === 1 && !LETTER_OR_DIGIT_RE.test(key);

  return (
    isKey &&
    event.metaKey === (has('meta') || (has('mod') && isApple)) &&
    event.ctrlKey === (has('ctrl') || (has('mod') && !isApple)) &&
    event.altKey === has('alt') &&
    (isShiftFree || event.shiftKey === has('shift'))
  );
}

/**
 * Calls {handler} when {hotkey} is pressed anywhere on the page, instead of what the browser does
 * with it: `mod+k` (`mod` is ⌘ on Apple's systems, Ctrl elsewhere), `mod+shift+p`, `?`. A hotkey
 * without a modifier is typing in a field, so it does nothing there. Keys that something handled
 * already, that repeat while held down, or that belong to an IME are left alone.
 *
 * @example useHotkey('mod+k', palette.toggle);
 */
function useHotkey(hotkey: string, handler: (event: KeyboardEvent) => void) {
  const handlerRef = React.useRef(handler);
  React.useLayoutEffect(() => {
    handlerRef.current = handler;
  });

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || isComposing(event)) return;
      if (!matchesHotkey(event, hotkey)) return;

      const isTyping =
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        event.target instanceof Element &&
        event.target.closest(TYPING_FIELD_SELECTOR) !== null;
      if (isTyping) return;

      event.preventDefault();
      handlerRef.current(event);
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [hotkey]);
}

export { useHotkey };
