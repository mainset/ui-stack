// @vitest-environment jsdom
import {
  THEME_STYLE_ID,
  applyTheme,
  createTheme,
  readSavedTheme,
  saveTheme,
} from '@mainset/ui-core/theme';
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';

import { render } from '../../../../test/dom.js';
import { MainSetProvider } from '../MainSetProvider.js';
import { createMainSetStore } from '../main-set-store.mjs';
import type { MainSetTheme } from '../main-set.types.mjs';

const KEY = 'theme';
const TEAL = { tones: { primary: '#0f766e' } };
const ROSE = { tones: { primary: '#b51a50' } };

let unmount: () => void = () => undefined;

afterEach(() => {
  unmount();
  localStorage.clear();
  document.getElementById(THEME_STYLE_ID)?.remove();
});

const written = () => document.querySelector('style[data-ms-theme]');

function mount(theme?: MainSetTheme) {
  const store = createMainSetStore({ theme });
  const element = (next: MainSetTheme) => (
    <MainSetProvider store={store} theme={next} themeStorageKey={KEY} />
  );
  const view = render(element(theme));
  ({ unmount } = view);

  return {
    store,
    rerender: (next: MainSetTheme) => view.rerender(element(next)),
  };
}

describe('MainSetProvider themeStorageKey', () => {
  it('saves what the visitor picks, and forgets it on undefined', () => {
    const { store } = mount();
    expect(localStorage).toHaveLength(0);

    React.act(() => store.theme.set(TEAL));
    expect(readSavedTheme(KEY)).toEqual(TEAL);

    React.act(() => store.theme.set(undefined));
    expect(localStorage).toHaveLength(0);
  });

  it("starts from the saved theme, over the app's, in place of the one the script wrote", () => {
    saveTheme(TEAL, KEY);
    applyTheme(TEAL);

    const { store } = mount(ROSE);
    expect(store.getState().ui.theme).toEqual(TEAL);
    expect(written()!.textContent).toBe(createTheme(TEAL));
    expect(document.getElementById(THEME_STYLE_ID)).toBeNull();
  });

  it("the app's new theme replaces its old one, never the visitor's pick", () => {
    const { store, rerender } = mount();

    rerender(ROSE);
    expect(store.getState().ui.theme).toEqual(ROSE);
    // It isn't a pick, so it isn't kept
    expect(localStorage).toHaveLength(0);

    React.act(() => store.theme.set(TEAL));
    rerender({ tones: { primary: '#145ccd' } });
    expect(store.getState().ui.theme).toEqual(TEAL);
  });

  it('follows a pick made in another tab', () => {
    const { store } = mount();
    saveTheme(TEAL, KEY);

    React.act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: KEY }));
    });
    expect(store.getState().ui.theme).toEqual(TEAL);
  });
});
