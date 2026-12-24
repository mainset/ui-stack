// @vitest-environment jsdom
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { byRole, render } from '../../../../../test/dom.js';
import { CopyButton } from '../index.mjs';

const writeText = vi.fn<(text: string) => Promise<void>>();

// NOTE: jsdom has no Clipboard API
Object.defineProperty(navigator, 'clipboard', {
  configurable: true,
  value: { writeText },
});

// The click handler awaits the clipboard: let that promise settle inside act()
const clickAndSettle = (target: Element) =>
  React.act(async () => {
    (target as HTMLElement).click();
  });
const advance = (ms: number) => React.act(() => vi.advanceTimersByTime(ms));

let unmount: () => void = () => undefined;
beforeEach(() => {
  vi.useFakeTimers();
  writeText.mockReset();
});
afterEach(() => {
  unmount();
  vi.useRealTimers();
});

describe('CopyButton', () => {
  it('copies its text, says so on the button and to screen readers, then resets', async () => {
    writeText.mockResolvedValue(undefined);
    const onCopy = vi.fn();
    let container: HTMLElement;
    ({ container, unmount } = render(
      <CopyButton cpyText="ms_sk_secret" cpyOnCopy={onCopy} />,
    ));
    const button = container.querySelector('button')!;
    expect(button.getAttribute('type')).toBe('button');
    expect(button.textContent).toBe('Copy');
    expect(byRole('status', container)!.textContent).toBe('');

    await clickAndSettle(button);
    expect(writeText).toHaveBeenCalledWith('ms_sk_secret');
    expect(onCopy).toHaveBeenCalledWith(true);
    expect(button.textContent).toBe('Copied');
    expect(byRole('status', container)!.textContent).toBe('Copied');

    advance(2000);
    expect(button.textContent).toBe('Copy');
    expect(byRole('status', container)!.textContent).toBe('');
  });

  it('reports a refusal instead of throwing', async () => {
    writeText.mockRejectedValue(new DOMException('Denied', 'NotAllowedError'));
    const onCopy = vi.fn();
    let container: HTMLElement;
    ({ container, unmount } = render(
      <CopyButton
        cpyText="x"
        cpyLabel="Копіювати"
        cpyFailedLabel="Не вдалося"
        cpyOnCopy={onCopy}
      />,
    ));

    await clickAndSettle(container.querySelector('button')!);
    expect(onCopy).toHaveBeenCalledWith(false);
    expect(container.querySelector('button')!.textContent).toBe('Не вдалося');
    expect(byRole('status', container)!.textContent).toBe('Не вдалося');
  });

  it('as an icon button, names itself with the label', async () => {
    writeText.mockResolvedValue(undefined);
    let container: HTMLElement;
    ({ container, unmount } = render(
      <CopyButton cpyText="x" cpyLabel="Copy key" btnIsIcon />,
    ));
    const button = container.querySelector('button')!;
    expect(button.getAttribute('aria-label')).toBe('Copy key');
    expect(button.textContent).toBe('');

    await clickAndSettle(button);
    expect(button.getAttribute('aria-label')).toBe('Copied');
  });

  it('gets the text on the click, pending until it is there', async () => {
    writeText.mockResolvedValue(undefined);
    let answer: (text: string) => void = () => undefined;
    const getText = vi.fn(
      () =>
        new Promise<string>((resolve) => {
          answer = resolve;
        }),
    );
    let container: HTMLElement;
    ({ container, unmount } = render(<CopyButton cpyText={getText} />));
    const button = container.querySelector('button')!;
    expect(getText).not.toHaveBeenCalled();

    await clickAndSettle(button);
    expect(button.getAttribute('aria-busy')).toBe('true');
    await clickAndSettle(button);
    expect(getText).toHaveBeenCalledTimes(1);

    await React.act(async () => answer('ms_sk_late'));
    expect(writeText).toHaveBeenCalledWith('ms_sk_late');
    expect(button.textContent).toBe('Copied');
    expect(button.hasAttribute('aria-busy')).toBe(false);
  });

  it('gives the browser the promise of the text where it takes one', async () => {
    const write = vi.fn(async (items: { data: Record<string, unknown> }[]) => {
      await items[0]!.data['text/plain'];
    });
    vi.stubGlobal(
      'ClipboardItem',
      class {
        constructor(public data: Record<string, unknown>) {}
      },
    );
    Object.assign(navigator.clipboard, { write });

    let container: HTMLElement;
    ({ container, unmount } = render(
      <CopyButton cpyText={async () => 'ms_sk_late'} />,
    ));
    await clickAndSettle(container.querySelector('button')!);
    expect(write).toHaveBeenCalledTimes(1);
    expect(writeText).not.toHaveBeenCalled();
    expect(container.querySelector('button')!.textContent).toBe('Copied');

    Reflect.deleteProperty(navigator.clipboard, 'write');
    vi.unstubAllGlobals();
  });

  it('says it failed when the text never comes', async () => {
    let container: HTMLElement;
    ({ container, unmount } = render(
      <CopyButton cpyText={() => Promise.reject(new Error('403'))} />,
    ));

    await clickAndSettle(container.querySelector('button')!);
    expect(writeText).not.toHaveBeenCalled();
    expect(container.querySelector('button')!.textContent).toBe('Copy failed');
  });

  it('renders on the server without touching the clipboard', () => {
    const html = renderToStaticMarkup(<CopyButton cpyText="x" />);
    expect(html).toContain('>Copy</');
    expect(writeText).not.toHaveBeenCalled();
  });
});
