// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  byRole,
  byText,
  click,
  nextFrame,
  pointerDown,
  press,
  render,
} from '../../../../../test/dom.js';
import { MainSetProvider } from '../../../../containers/MainSetContext/MainSetProvider.js';
import { Button } from '../../../stateless/Button/index.mjs';
import { Dialog } from '../../Dialog/index.mjs';
import { Tooltip } from '../../Tooltip/index.mjs';
import { Popover } from '../Popover.js';

function Filters() {
  return (
    <Popover popPlacement="bottom" popAlign="end">
      <Popover.Trigger>
        <Button>Filters</Button>
      </Popover.Trigger>
      <Popover.Content aria-label="Filters">
        <input aria-label="Search" />
        <Button>Apply</Button>
      </Popover.Content>
    </Popover>
  );
}

const trigger = () => byText('Filters').closest('button')!;

let unmount: () => void = () => undefined;
afterEach(() => unmount());

describe('Popover', () => {
  it('opens on click, focus inside; Escape closes and returns the focus', async () => {
    ({ unmount } = render(<Filters />));
    expect(trigger().getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger().getAttribute('aria-expanded')).toBe('false');

    trigger().focus();
    click(trigger());
    await nextFrame();

    const content = byRole('dialog')!;
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    expect(trigger().getAttribute('aria-controls')).toBe(content.id);
    expect(content.className).toBe('ms-popover');
    expect(content.style.position).toBe('fixed');
    expect(document.activeElement!.getAttribute('aria-label')).toBe('Search');
    // rendered next to its trigger, so the Tab order goes on from there
    expect(trigger().nextElementSibling).toBe(content);

    press(document.activeElement!, 'Escape');
    expect(byRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger());
  });

  it('a press outside closes it; the trigger toggles', () => {
    ({ unmount } = render(<Filters />));
    click(trigger());
    pointerDown(document.body);
    expect(byRole('dialog')).toBeNull();

    click(trigger());
    pointerDown(trigger());
    click(trigger());
    expect(byRole('dialog')).toBeNull();
  });

  it('Escape inside a dialog closes the popover only', async () => {
    ({ unmount } = render(
      <MainSetProvider>
        <Dialog dlgIsOpen aria-label="Settings">
          <Filters />
        </Dialog>
      </MainSetProvider>,
    ));
    click(trigger());
    await nextFrame();

    press(document.activeElement!, 'Escape');
    expect(document.querySelector('.ms-popover')).toBeNull();
    expect(byRole('dialog')!.getAttribute('aria-label')).toBe('Settings');
  });
});

describe('Tooltip', () => {
  function CopyButton() {
    return (
      <Tooltip tipContent="Copy link">
        <Button btnIsIcon aria-label="Copy" aria-describedby="extra">
          ⧉
        </Button>
      </Tooltip>
    );
  }

  it('describes its trigger; shows on focus, hides on blur', () => {
    ({ unmount } = render(<CopyButton />));
    const button = byText('⧉').closest('button')!;
    const tooltip = byRole('tooltip')!;

    expect(button.getAttribute('aria-describedby')).toBe(`extra ${tooltip.id}`);
    expect(tooltip.hidden).toBe(true);

    React.act(() => button.focus());
    expect(tooltip.hidden).toBe(false);
    expect(tooltip.style.position).toBe('fixed');

    React.act(() => button.blur());
    expect(tooltip.hidden).toBe(true);
  });

  it('other keys leave it where it is', () => {
    ({ unmount } = render(<CopyButton />));
    const button = byText('⧉').closest('button')!;
    React.act(() => button.focus());

    expect(press(button, 'a').defaultPrevented).toBe(false);
    expect(byRole('tooltip')!.hidden).toBe(false);
  });

  describe('with a pointer', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });
    afterEach(() => {
      vi.useRealTimers();
    });

    const wait = (ms: number) => React.act(() => vi.advanceTimersByTime(ms));
    /** React's `onPointerEnter` and `onPointerLeave` come from these two */
    const movePointer = (from: Element, to: Element) =>
      React.act(() => {
        from.dispatchEvent(
          new MouseEvent('pointerout', { bubbles: true, relatedTarget: to }),
        );
        to.dispatchEvent(
          new MouseEvent('pointerover', { bubbles: true, relatedTarget: from }),
        );
      });

    it('shows after its delay, not when the pointer only passes by', () => {
      ({ unmount } = render(<CopyButton />));
      const button = byText('⧉').closest('button')!;
      const tooltip = byRole('tooltip')!;

      movePointer(document.body, button);
      wait(399);
      movePointer(button, document.body);
      wait(1000);
      expect(tooltip.hidden).toBe(true);

      movePointer(document.body, button);
      wait(400);
      expect(tooltip.hidden).toBe(false);
    });

    it('stays while the pointer is on it, and hides once it has left both', () => {
      ({ unmount } = render(<CopyButton />));
      const button = byText('⧉').closest('button')!;
      const tooltip = byRole('tooltip')!;
      movePointer(document.body, button);
      wait(400);

      // On its way from one to the other it is over neither for a moment
      movePointer(button, document.body);
      wait(50);
      movePointer(document.body, tooltip);
      wait(1000);
      expect(tooltip.hidden).toBe(false);

      movePointer(tooltip, document.body);
      wait(100);
      expect(tooltip.hidden).toBe(true);
    });
  });

  it('Escape hides it, keeping the focus, before a dialog sees the key', () => {
    ({ unmount } = render(
      <MainSetProvider>
        <Dialog dlgIsOpen aria-label="Share">
          <CopyButton />
        </Dialog>
      </MainSetProvider>,
    ));
    const button = byText('⧉').closest('button')!;
    React.act(() => button.focus());

    press(button, 'Escape');
    expect(byRole('tooltip')!.hidden).toBe(true);
    expect(document.activeElement).toBe(button);
    expect(byRole('dialog')).not.toBeNull();
  });

  it('renders its trigger once on mount', () => {
    const Trigger = vi.fn((props: React.ComponentProps<'button'>) => (
      <button type="button" {...props}>
        Copy
      </button>
    ));
    ({ unmount } = render(
      <Tooltip tipContent="Copy link">
        <Trigger />
      </Tooltip>,
    ));
    expect(Trigger).toHaveBeenCalledTimes(1);
  });

  it('is measured only while shown: a table can have thousands of hidden ones', async () => {
    const measure = vi.spyOn(Element.prototype, 'getBoundingClientRect');
    ({ unmount } = render(
      <Tooltip tipContent="Copy link">
        <Button>Copy</Button>
      </Tooltip>,
    ));
    expect(measure).not.toHaveBeenCalled();

    await React.act(async () => byText('Copy').closest('button')!.focus());
    expect(measure).toHaveBeenCalled();
    measure.mockRestore();
  });

  const PortaledTooltip = () => (
    <section>
      <Tooltip tipContent="Copy link" tipIsPortaled>
        <Button>Copy</Button>
      </Tooltip>
    </section>
  );

  it('tipIsPortaled: in the overlay root while shown, beside its trigger otherwise', () => {
    ({ unmount } = render(
      <MainSetProvider>
        <PortaledTooltip />
      </MainSetProvider>,
    ));
    const button = byText('Copy').closest('button')!;
    const section = document.querySelector('section')!;
    const describes = () =>
      document.getElementById(button.getAttribute('aria-describedby')!) ===
      byRole('tooltip');
    expect(byRole('tooltip')!.parentElement).toBe(section);
    expect(describes()).toBe(true);

    React.act(() => button.focus());
    expect(byRole('tooltip')!.hidden).toBe(false);
    expect(byRole('tooltip')!.parentElement!.id).toBe('ms-overlay__root');
    expect(describes()).toBe(true);

    React.act(() => button.blur());
    expect(byRole('tooltip')!.hidden).toBe(true);
    expect(byRole('tooltip')!.parentElement).toBe(section);
  });

  it('tipIsPortaled: in a dialog it stays in the dialog', () => {
    ({ unmount } = render(
      <MainSetProvider>
        <Dialog dlgIsOpen aria-label="Share">
          <PortaledTooltip />
        </Dialog>
      </MainSetProvider>,
    ));
    React.act(() => byText('Copy').closest('button')!.focus());

    expect(byRole('tooltip')!.hidden).toBe(false);
    expect(byRole('tooltip')!.parentElement).toBe(byRole('dialog'));
  });
});
