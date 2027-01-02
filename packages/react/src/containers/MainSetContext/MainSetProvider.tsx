'use client';

import { createTheme, readSavedTheme, saveTheme } from '@mainset/ui-core/theme';
import React from 'react';

// NOTE: avoid loop dependency as MainSetProvider uses OverlayContainer
import { OverlayContainer } from '../Overlay/OverlayContainer.js';
import { ToastRegion } from '../Toast/ToastRegion.js';
import { MainSetStoreContext, useMainSetState } from './MainSetContext.mjs';
import type { MainSetStore } from './main-set-store.mjs';
import { createMainSetStore } from './main-set-store.mjs';
import type {
  MainSetInitialStateOption,
  MainSetTheme,
} from './main-set.types.mjs';
import { useThemeStorage } from './use-theme-storage.mjs';

interface MainSetProviderOwnProps {
  children?: React.ReactNode;
  /**
   * Runtime theme (brand colors and any `--ms-*` values), rendered as one `<style>` element, so it
   * is server-rendered without a flash. `useTheme().setTheme` changes it on the client; a new value
   * of this prop (by content, not identity) resets it.
   * Invalid colors throw (see `createTheme` in `@mainset/ui-core/theme`).
   */
  theme?: MainSetTheme | undefined;
  /**
   * Keeps the theme a visitor picks (`useTheme().setTheme`) in `localStorage` under this key, e.g.
   * `THEME__STORAGE_KEY`: it wins over `theme` on their next visits, until `setTheme(undefined)`
   * forgets it. Add `savedThemeScript()` of `@mainset/ui-core/theme` to the `<head>`, so it's
   * there in the first paint
   */
  themeStorageKey?: string | undefined;
  /** CSP nonce for the theme `<style>` element */
  themeNonce?: string | undefined;
  /** The name of the toast list for assistive tech, in the page's language @default 'Notifications' */
  toastRegionLabel?: string | undefined;
  /** The name of a toast's close button, in the page's language @default 'Dismiss' */
  toastDismissLabel?: string | undefined;
}

type MainSetProviderProps = MainSetProviderOwnProps &
  (
    | ({ store?: undefined } & MainSetInitialStateOption)
    | {
        /**
         * A store made with `createMainSetStore()`, to reach it outside React too; give it the
         * starting state there
         */
        store: MainSetStore;
        initialState?: undefined;
      }
  );

// The runtime theme, as one `<style>`: re-renders alone when the theme changes
function ThemeStyle({ nonce }: { nonce?: string | undefined }) {
  const theme = useMainSetState((state) => state.ui.theme);
  const themeCss = React.useMemo(
    () => (theme ? createTheme(theme) : ''),
    [theme],
  );

  if (!themeCss) return null;

  return (
    <style
      data-ms-theme=""
      nonce={nonce}
      // NOTE: {createTheme} output is normalized hex colors + values validated against
      // `;{}<>`, so it can't close the element; set as HTML so SSR doesn't entity-escape it
      dangerouslySetInnerHTML={{ __html: themeCss }}
    />
  );
}

/**
 * The root of every mainset React app, mounted once: keeps the MainSet state — the UI the library
 * manages (`ui`: theme, overlays, toasts, layouts) and the app's own (`custom`, `ui.custom`) —
 * and renders the theme, the overlays' backdrop and the toasts.
 *
 * @example
 * <MainSetProvider toastRegionLabel={t('notifications')}>
 *   <RouterProvider router={router} />
 * </MainSetProvider>
 */
function MainSetProvider({
  children,
  theme,
  themeStorageKey,
  themeNonce,
  toastRegionLabel,
  toastDismissLabel,
  ...storeProps
}: MainSetProviderProps) {
  const [store] = React.useState(
    () =>
      storeProps.store ??
      createMainSetStore({
        ...(storeProps as MainSetInitialStateOption),
        theme,
      }),
  );

  useThemeStorage(store, themeStorageKey);

  // A new `theme` prop (by its CSS, so an inline `theme={{ … }}` object doesn't reset
  // `setTheme` changes on every render) replaces the theme
  const themePropCss = React.useMemo(
    () => (theme ? createTheme(theme) : ''),
    [theme],
  );
  const themePropCssRef = React.useRef(themePropCss);
  React.useLayoutEffect(() => {
    if (themePropCssRef.current === themePropCss) return;

    themePropCssRef.current = themePropCss;
    if (themeStorageKey) {
      // NOTE: the visitor's own pick stays
      if (readSavedTheme(themeStorageKey)) return;
      store.theme.set(theme);
      // The app's theme isn't a pick: nothing to keep
      saveTheme(null, themeStorageKey);
      return;
    }

    store.theme.set(theme);
  }, [store, theme, themePropCss, themeStorageKey]);

  return (
    <MainSetStoreContext.Provider value={store}>
      <ThemeStyle nonce={themeNonce} />
      <OverlayContainer />
      {children}
      <ToastRegion
        toastRegionLabel={toastRegionLabel}
        toastDismissLabel={toastDismissLabel}
      />
    </MainSetStoreContext.Provider>
  );
}

export { MainSetProvider };
export type { MainSetProviderProps };
