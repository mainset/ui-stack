// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { render } from '../../../test/dom.js';
import {
  COLOR_SCHEME__STORAGE_KEY,
  colorSchemeScript,
  useColorScheme,
} from '../useColorScheme.mjs';

// jsdom has no matchMedia: an OS whose scheme the tests switch
let osIsDark = false;
const osListeners = new Set<() => void>();

function setOsDark(isDark: boolean) {
  osIsDark = isDark;
  React.act(() => osListeners.forEach((listener) => listener()));
}

window.matchMedia = ((query: string) => ({
  get matches() {
    return query.includes('dark') && osIsDark;
  },
  addEventListener: (_type: string, listener: () => void) =>
    osListeners.add(listener),
  removeEventListener: (_type: string, listener: () => void) =>
    osListeners.delete(listener),
})) as unknown as typeof window.matchMedia;

function SchemeReport({ name }: { name: string }) {
  const { colorScheme, resolvedColorScheme, setColorScheme } = useColorScheme();

  return (
    <div data-testid={name}>
      <output>{`${colorScheme}:${resolvedColorScheme}`}</output>
      <button type="button" onClick={() => setColorScheme('dark')}>
        dark
      </button>
      <button type="button" onClick={() => setColorScheme('system')}>
        system
      </button>
    </div>
  );
}

// NOTE: runs the `<head>` script's text, as the browser does with an inline <script>
// eslint-disable-next-line no-new-func
const runInlineScript = (script: string) => new Function(script)();

const theme = () => document.documentElement.dataset.theme;
const report = (container: HTMLElement, name = 'first') =>
  container.querySelector(`[data-testid="${name}"] output`)?.textContent;
const click = (container: HTMLElement, label: string) =>
  React.act(() =>
    [...container.querySelectorAll('button')]
      .find((button) => button.textContent === label)
      ?.click(),
  );

let unmount: () => void = () => undefined;

beforeEach(() => {
  localStorage.clear();
  osIsDark = false;
  document.documentElement.dataset.theme = 'system';
});
afterEach(() => unmount());

describe('colorSchemeScript', () => {
  it('applies the stored scheme, else the OS one', () => {
    localStorage.setItem(COLOR_SCHEME__STORAGE_KEY, 'dark');
    runInlineScript(colorSchemeScript());
    expect(theme()).toBe('dark');

    localStorage.clear();
    osIsDark = true;
    runInlineScript(colorSchemeScript());
    expect(theme()).toBe('dark');

    osIsDark = false;
    runInlineScript(colorSchemeScript());
    expect(theme()).toBe('light');
  });

  it('reads the given key', () => {
    localStorage.setItem('site:scheme', 'dark');
    runInlineScript(colorSchemeScript('site:scheme'));
    expect(theme()).toBe('dark');
  });
});

describe('useColorScheme', () => {
  it('resolves `system` through the OS where no script ran', () => {
    osIsDark = true;
    ({ unmount } = render(<SchemeReport name="first" />));

    expect(theme()).toBe('dark');
  });

  it('stores a choice, and every hook on the page follows it', () => {
    let container: HTMLElement;
    ({ container, unmount } = render(
      <>
        <SchemeReport name="first" />
        <SchemeReport name="second" />
      </>,
    ));
    expect(report(container, 'second')).toBe('system:light');

    click(container, 'dark');

    expect(theme()).toBe('dark');
    expect(localStorage.getItem(COLOR_SCHEME__STORAGE_KEY)).toBe('dark');
    expect(report(container, 'second')).toBe('dark:dark');
  });

  it('follows the OS while the choice is `system`, and not after a choice', () => {
    let container: HTMLElement;
    ({ container, unmount } = render(<SchemeReport name="first" />));

    setOsDark(true);
    expect(report(container)).toBe('system:dark');

    click(container, 'dark');
    setOsDark(false);
    expect(theme()).toBe('dark');

    click(container, 'system');
    expect(localStorage.getItem(COLOR_SCHEME__STORAGE_KEY)).toBeNull();
    expect(report(container)).toBe('system:light');
  });

  it('follows a choice made in another tab', () => {
    let container: HTMLElement;
    ({ container, unmount } = render(<SchemeReport name="first" />));

    localStorage.setItem(COLOR_SCHEME__STORAGE_KEY, 'dark');
    React.act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', { key: COLOR_SCHEME__STORAGE_KEY }),
      );
    });

    expect(report(container)).toBe('dark:dark');
  });
});
