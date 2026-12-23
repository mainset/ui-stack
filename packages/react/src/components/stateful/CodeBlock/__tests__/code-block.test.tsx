// @vitest-environment jsdom
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { byRole, render } from '../../../../../test/dom.js';
import { CodeBlock } from '../index.mjs';

const html = (element: React.ReactElement) => renderToStaticMarkup(element);

// NOTE: jsdom has no Clipboard API and no layout: the test says when the code is too wide
const writeText = vi.fn<(text: string) => Promise<void>>();
Object.defineProperty(navigator, 'clipboard', {
  configurable: true,
  value: { writeText },
});

let measure: () => void = () => undefined;
class ResizeObserverStub {
  constructor(callback: () => void) {
    measure = callback;
  }

  observe = () => undefined;
  disconnect = () => undefined;
}

const setScrollWidth = (node: Element, scrollWidth: number) => {
  Object.defineProperty(node, 'scrollWidth', {
    configurable: true,
    value: scrollWidth,
  });
  React.act(() => measure());
};

let unmount: () => void = () => undefined;
beforeEach(() => {
  writeText.mockReset().mockResolvedValue(undefined);
  vi.stubGlobal('ResizeObserver', ResizeObserverStub);
});
afterEach(() => {
  unmount();
  vi.unstubAllGlobals();
});

describe('CodeBlock', () => {
  it('is a pre with the code, and nothing else without a title and a copy button', () => {
    expect(
      html(
        <CodeBlock
          cdbCode="a < b"
          cdbHasCopyButton={false}
          cdbIsWrapped
          className="wide"
        />,
      ),
    ).toBe(
      '<div class="wide ms-code-block ms-code-block--wrapped">' +
        '<pre dir="ltr" class="ms-code-block__pre">' +
        '<code class="ms-code-block__code" translate="no">a &lt; b</code></pre></div>',
    );
  });

  it('copies the plain code while showing the highlighted one', async () => {
    const onCopy = vi.fn();
    let container: HTMLElement;
    ({ container, unmount } = render(
      <CodeBlock
        cdbCode="pnpm build"
        cpyLabel="Copy the command"
        cpyOnCopy={onCopy}
      >
        <b>pnpm</b> build
      </CodeBlock>,
    ));

    expect(container.querySelector('code')!.innerHTML).toBe(
      '<b>pnpm</b> build',
    );
    const button = container.querySelector('button')!;
    expect(button.getAttribute('aria-label')).toBe('Copy the command');

    await React.act(async () => button.click());
    expect(writeText).toHaveBeenCalledWith('pnpm build');
    expect(onCopy).toHaveBeenCalledWith(true);
  });

  it('the copy button is in the header, or after the code without one', () => {
    const titled = html(<CodeBlock cdbCode="x" cdbTitle="kontora.toml" />);
    expect(titled.indexOf('<button')).toBeLessThan(titled.indexOf('<pre'));
    expect(titled).not.toContain('ms-code-block__copy');

    const untitled = html(<CodeBlock cdbCode="x" />);
    expect(untitled.indexOf('<button')).toBeGreaterThan(
      untitled.indexOf('<pre'),
    );
    expect(untitled).not.toContain('ms-code-block__header');
  });

  it('is a named, focusable region only while it scrolls', () => {
    const view = render(<CodeBlock cdbCode="x" cdbLabel="Command" />);
    unmount = view.unmount;
    const pre = view.container.querySelector('pre')!;
    expect(pre.hasAttribute('tabindex')).toBe(false);
    expect(byRole('region', view.container)).toBeNull();

    setScrollWidth(pre, 900);
    expect(pre.tabIndex).toBe(0);
    expect(byRole('region', view.container)).toBe(pre);
    expect(pre.getAttribute('aria-label')).toBe('Command');

    view.rerender(<CodeBlock cdbCode="x" cdbTitle="kontora.toml" />);
    expect(pre.hasAttribute('aria-label')).toBe(false);
    expect(
      document.getElementById(pre.getAttribute('aria-labelledby')!)!
        .textContent,
    ).toBe('kontora.toml');

    setScrollWidth(pre, 0);
    expect(pre.hasAttribute('tabindex')).toBe(false);
    expect(pre.hasAttribute('role')).toBe(false);
  });
});
