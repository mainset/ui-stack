// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';

import {
  THEME_STYLE_ID,
  THEME__STORAGE_KEY,
  createTheme,
  readSavedTheme,
  saveTheme,
  savedThemeScript,
} from '../index.mjs';

const TEAL = { tones: { primary: '#0f766e' } };

/** Runs the script as the browser does, inline in `<head>` */
function runScript(code: string, nonce = '') {
  const script = document.createElement('script');
  script.nonce = nonce;
  script.textContent = code;
  document.head.append(script);
}

afterEach(() => {
  localStorage.clear();
  document.head.innerHTML = '';
});

describe('a saved theme', () => {
  it('is read back as it was saved, until it is forgotten', () => {
    expect(readSavedTheme()).toBeNull();

    saveTheme(TEAL);
    expect(readSavedTheme()).toEqual(TEAL);
    expect(readSavedTheme('another-key')).toBeNull();

    saveTheme(null);
    expect(localStorage.getItem(THEME__STORAGE_KEY)).toBeNull();
  });

  it.each([
    ['not JSON', '{'],
    ['not a theme', JSON.stringify({ theme: { tones: { primary: 'x' } } })],
  ])('is ignored when it is %s', (_label, stored) => {
    localStorage.setItem(THEME__STORAGE_KEY, stored);
    expect(readSavedTheme()).toBeNull();
  });

  it('is shown by the inline script, with its nonce', () => {
    saveTheme(TEAL);
    runScript(savedThemeScript(), 'r4nd0m');

    const style = document.getElementById(THEME_STYLE_ID) as HTMLStyleElement;
    expect(style.textContent).toBe(createTheme(TEAL));
    expect(style.nonce).toBe('r4nd0m');
  });

  it('the script does nothing without one, or with something else in its place', () => {
    runScript(savedThemeScript());
    localStorage.setItem(THEME__STORAGE_KEY, '{');
    runScript(savedThemeScript());

    expect(document.querySelector('style')).toBeNull();
  });
});
