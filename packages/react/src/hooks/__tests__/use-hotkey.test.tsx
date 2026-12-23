// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { at, press, render } from '../../../test/dom.js';
import { useHotkey } from '../useHotkey.mjs';

const handler = vi.fn();

function Page({ hotkey }: { hotkey: string }) {
  useHotkey(hotkey, handler);

  return (
    <>
      <input />
      <div contentEditable suppressContentEditableWarning>
        Note
      </div>
    </>
  );
}

const onPlatform = (platform: string) =>
  vi.spyOn(navigator, 'platform', 'get').mockReturnValue(platform);

let unmount: () => void = () => undefined;
afterEach(() => {
  unmount();
  vi.restoreAllMocks();
  handler.mockReset();
});

const mount = (hotkey: string) => {
  ({ unmount } = render(<Page hotkey={hotkey} />));
};

describe('useHotkey', () => {
  it('mod is ⌘ on a Mac, Ctrl elsewhere; the browser does nothing with the key then', () => {
    onPlatform('MacIntel');
    mount('mod+k');
    expect(press(document.body, 'k', { metaKey: true }).defaultPrevented).toBe(
      true,
    );
    expect(press(document.body, 'k', { ctrlKey: true }).defaultPrevented).toBe(
      false,
    );
    expect(handler).toHaveBeenCalledTimes(1);

    onPlatform('Win32');
    press(document.body, 'k', { ctrlKey: true });
    expect(handler).toHaveBeenCalledTimes(2);
  });

  it('needs exactly its modifiers', () => {
    onPlatform('Win32');
    mount('mod+shift+p');
    press(document.body, 'P', { ctrlKey: true, shiftKey: true });
    press(document.body, 'p', { ctrlKey: true });
    press(document.body, 'P', { ctrlKey: true, shiftKey: true, altKey: true });
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('finds the key by its place on a layout of another script', () => {
    onPlatform('Win32');
    mount('mod+k');
    press(document.body, 'л', { ctrlKey: true, code: 'KeyK' });
    expect(handler).toHaveBeenCalledTimes(1);
    // a Latin layout says itself which key it is (Dvorak has `t` there)
    press(document.body, 't', { ctrlKey: true, code: 'KeyK' });
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('works in a field only with a modifier', () => {
    onPlatform('Win32');
    mount('mod+k');
    press(document.querySelector('input')!, 'k', { ctrlKey: true });
    expect(handler).toHaveBeenCalledTimes(1);
    unmount();

    mount('?');
    press(document.querySelector('input')!, '?', { shiftKey: true });
    press(at(document.querySelectorAll('[contenteditable]'), 0), '?');
    expect(handler).toHaveBeenCalledTimes(1);
    press(document.body, '?', { shiftKey: true });
    press(document.body, '?');
    expect(handler).toHaveBeenCalledTimes(3);
  });

  it('leaves alone what repeats, is composed, or was handled already', () => {
    onPlatform('Win32');
    mount('mod+k');
    press(document.body, 'k', { ctrlKey: true, repeat: true });
    press(document.body, 'k', { ctrlKey: true, isComposing: true });
    const input = document.querySelector('input')!;
    input.addEventListener('keydown', (event) => event.preventDefault());
    press(input, 'k', { ctrlKey: true });
    expect(handler).not.toHaveBeenCalled();
  });
});
