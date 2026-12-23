import type { CreateThemeOptions } from './create-theme.mjs';
import { THEME_STYLE_ID, createTheme } from './create-theme.mjs';

/** The default `localStorage` key of a visitor's theme */
const THEME__STORAGE_KEY = 'ms-theme';

/** What's stored: the theme, and its CSS for `savedThemeScript()`, which has no `createTheme()` */
interface SavedTheme {
  theme: CreateThemeOptions;
  css: string;
}

/**
 * The inline `<head>` script that shows a visitor's saved theme before the first paint, so the
 * built-in one never flashes. Put the returned string in a `<script>` after your stylesheets.
 * Under a CSP the `<style>` it adds takes the script's nonce.
 */
const savedThemeScript = (storageKey = THEME__STORAGE_KEY) =>
  `try{var t=JSON.parse(localStorage.getItem(${JSON.stringify(storageKey)}));if(t&&t.css){var s=document.createElement('style');s.id='${THEME_STYLE_ID}';s.nonce=document.currentScript.nonce;s.textContent=t.css;document.head.appendChild(s)}}catch(e){}`;

/**
 * The theme a visitor saved, `null` without one (or where storage is blocked, or it's not a theme
 * `createTheme()` takes any more)
 */
function readSavedTheme(
  storageKey = THEME__STORAGE_KEY,
): CreateThemeOptions | null {
  try {
    const saved = JSON.parse(
      localStorage.getItem(storageKey) ?? 'null',
    ) as SavedTheme | null;
    if (!saved) return null;
    createTheme(saved.theme);

    return saved.theme;
  } catch {
    return null;
  }
}

/** Keeps a visitor's theme in this browser; `null` forgets it. Apply it yourself: `applyTheme()` */
function saveTheme(
  theme: CreateThemeOptions | null | undefined,
  storageKey = THEME__STORAGE_KEY,
): void {
  const saved: SavedTheme | null = theme
    ? { theme, css: createTheme(theme) }
    : null;

  try {
    if (saved) localStorage.setItem(storageKey, JSON.stringify(saved));
    else localStorage.removeItem(storageKey);
  } catch {
    // NOTE: storage can be blocked (private mode): the theme then lasts for this page only
  }
}

export { readSavedTheme, savedThemeScript, saveTheme, THEME__STORAGE_KEY };
