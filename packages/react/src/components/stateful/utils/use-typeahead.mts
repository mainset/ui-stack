'use client';

import React from 'react';

import { foldText } from './search-by-text.mjs';

// Typed characters within this time form one search
const TYPEAHEAD__RESET_MS = 500;
const REPEATED_LETTER_RE = /^(.)\1+$/;

/** Whether the key types a character, rather than being a shortcut or a named key */
const isCharacterKey = (event: React.KeyboardEvent) =>
  event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;

/**
 * Typing jumps to an item: returns a function that adds the typed {key} to the search and gives
 * the next item whose text starts with it. Repeating one letter cycles through the items
 * starting with it.
 */
function useTypeahead() {
  const searchRef = React.useRef({
    query: '',
    timeoutId: undefined as ReturnType<typeof setTimeout> | undefined,
  });

  React.useEffect(() => () => clearTimeout(searchRef.current.timeoutId), []);

  // NOTE: declared, not an arrow: `<T>() =>` doesn't build in a `.mts` file
  function findNext<T>(
    key: string,
    items: readonly T[],
    currentIndex: number,
    getText: (item: T) => string,
  ): T | undefined {
    const search = searchRef.current;
    clearTimeout(search.timeoutId);
    search.query += foldText(key);
    search.timeoutId = setTimeout(() => {
      search.query = '';
    }, TYPEAHEAD__RESET_MS);

    const repeatedLetter = REPEATED_LETTER_RE.exec(search.query)?.[1];
    const query = repeatedLetter ?? search.query;
    // NOTE: a longer search may still be about the current item ("e", then "ex")
    const from =
      query.length > 1 ? Math.max(currentIndex, 0) : currentIndex + 1;

    return [...items.slice(from), ...items.slice(0, from)].find((item) =>
      foldText(getText(item)).trim().startsWith(query),
    );
  }

  return findNext;
}

export { isCharacterKey, useTypeahead };
