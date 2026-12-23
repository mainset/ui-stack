import {
  THEME_STYLE_ID,
  readSavedTheme,
  saveTheme,
} from '@mainset/ui-core/theme';
import React from 'react';

import type { MainSetStore } from './main-set-store.mjs';

/**
 * Keeps the store's theme in `localStorage` under {storageKey}: starts from the saved one, saves
 * every change, follows other tabs. Without a key it does nothing.
 */
function useThemeStorage(store: MainSetStore, storageKey: string | undefined) {
  // NOTE: a layout effect, so the saved theme is there before the first paint after hydration
  React.useLayoutEffect(() => {
    if (!storageKey) return undefined;

    const readTheme = () => store.getState().ui.theme;
    const saved = readSavedTheme(storageKey);
    if (saved) store.theme.set(saved);
    // The provider's own `<style>` has it from here on, not the one of `savedThemeScript()`
    document.head.querySelector(`#${THEME_STYLE_ID}`)?.remove();

    let current = readTheme();
    const unsubscribe = store.subscribe(() => {
      const next = readTheme();
      if (next === current) return;

      current = next;
      saveTheme(next, storageKey);
    });

    const followOtherTab = (event: StorageEvent) => {
      if (event.key !== storageKey) return;

      current = readSavedTheme(storageKey) ?? undefined;
      store.theme.set(current);
    };

    window.addEventListener('storage', followOtherTab);

    return () => {
      unsubscribe();
      window.removeEventListener('storage', followOtherTab);
    };
  }, [store, storageKey]);
}

export { useThemeStorage };
