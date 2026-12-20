'use client';

import React from 'react';

/** The visitor's choice: a scheme of their own, or `system` to follow the OS */
type ColorScheme = 'light' | 'dark' | 'system';

/** What the page shows: the choice, with `system` resolved through the OS */
type ResolvedColorScheme = 'light' | 'dark';

interface UseColorSchemeOptions {
  /** `localStorage` key of the choice; the same key as in `colorSchemeScript()` */
  storageKey?: string | undefined;
}

const COLOR_SCHEME__STORAGE_KEY = 'ms-color-scheme';

const DARK_COLOR_SCHEME__MEDIA_QUERY = '(prefers-color-scheme: dark)';

/**
 * The inline `<head>` script that sets `<html data-theme>` before the first paint, so a stored
 * dark scheme never flashes light. Put the returned string in a `<script>` (or copy it into a
 * static HTML template). With no script, `data-theme="system"` on `<html>` still follows the OS.
 */
const colorSchemeScript = (storageKey = COLOR_SCHEME__STORAGE_KEY) =>
  `try{var s=localStorage.getItem(${JSON.stringify(storageKey)});document.documentElement.dataset.theme=s==='light'||s==='dark'?s:matchMedia('${DARK_COLOR_SCHEME__MEDIA_QUERY}').matches?'dark':'light'}catch(e){}`;

const readStoredColorScheme = (storageKey: string): ColorScheme => {
  try {
    const stored = localStorage.getItem(storageKey);

    return stored === 'light' || stored === 'dark' ? stored : 'system';
  } catch {
    return 'system';
  }
};

const resolveColorScheme = (colorScheme: ColorScheme): ResolvedColorScheme => {
  if (colorScheme !== 'system') return colorScheme;

  return matchMedia(DARK_COLOR_SCHEME__MEDIA_QUERY).matches ? 'dark' : 'light';
};

const readAppliedColorScheme = (): ResolvedColorScheme | undefined => {
  const { theme } = document.documentElement.dataset;

  return theme === 'light' || theme === 'dark' ? theme : undefined;
};

// NOTE: one store for every `useColorScheme()` on the page, so all of them change together
const listeners = new Set<() => void>();

const applyColorScheme = (storageKey: string) => {
  const resolved = resolveColorScheme(readStoredColorScheme(storageKey));

  if (document.documentElement.dataset.theme !== resolved) {
    document.documentElement.dataset.theme = resolved;
  }

  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

/**
 * The page's color scheme: `<html data-theme>` holds the resolved `light` / `dark` and is the
 * source of truth, `localStorage` holds the choice. Every hook on the page stays in sync, and the
 * page follows the OS (and other tabs) while the choice is `system`.
 *
 * On the server and while hydrating, `colorScheme` is `system` and `resolvedColorScheme` is
 * `undefined`: show scheme-dependent UI (an icon) with `[data-theme]` CSS so the first paint is
 * already right.
 */
function useColorScheme({
  storageKey = COLOR_SCHEME__STORAGE_KEY,
}: UseColorSchemeOptions = {}) {
  const colorScheme = React.useSyncExternalStore(
    subscribe,
    () => readStoredColorScheme(storageKey),
    (): ColorScheme => 'system',
  );
  const resolvedColorScheme = React.useSyncExternalStore(
    subscribe,
    readAppliedColorScheme,
    () => undefined,
  );

  React.useEffect(() => {
    // NOTE: where the inline script didn't run, resolve the scheme after hydration instead
    applyColorScheme(storageKey);

    const followChange = () => applyColorScheme(storageKey);
    const darkColorScheme = matchMedia(DARK_COLOR_SCHEME__MEDIA_QUERY);
    const followOtherTab = (event: StorageEvent) => {
      if (event.key === storageKey) followChange();
    };

    darkColorScheme.addEventListener('change', followChange);
    window.addEventListener('storage', followOtherTab);

    return () => {
      darkColorScheme.removeEventListener('change', followChange);
      window.removeEventListener('storage', followOtherTab);
    };
  }, [storageKey]);

  // NOTE: applies synchronously, so a caller can wrap it in `document.startViewTransition()`
  const setColorScheme = React.useCallback(
    (nextColorScheme: ColorScheme) => {
      try {
        if (nextColorScheme === 'system') {
          localStorage.removeItem(storageKey);
        } else {
          localStorage.setItem(storageKey, nextColorScheme);
        }
      } catch {
        // NOTE: storage can be blocked (private mode): the choice then lasts for this page only
        document.documentElement.dataset.theme =
          resolveColorScheme(nextColorScheme);
        listeners.forEach((listener) => listener());

        return;
      }

      applyColorScheme(storageKey);
    },
    [storageKey],
  );

  return { colorScheme, resolvedColorScheme, setColorScheme };
}

export { COLOR_SCHEME__STORAGE_KEY, colorSchemeScript, useColorScheme };
export type { ColorScheme, ResolvedColorScheme, UseColorSchemeOptions };
