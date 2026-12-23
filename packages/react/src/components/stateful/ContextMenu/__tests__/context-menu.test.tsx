// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  byRole,
  byText,
  click,
  pointerDown,
  press,
  render,
} from '../../../../../test/dom.js';
import { Menu } from '../../Menu/index.mjs';
import { ContextMenu } from '../index.mjs';

const onRedeploy = vi.fn();
const onRowContextMenu = vi.fn();

const Actions = () => (
  <Menu.List aria-label="Deploy 8Qv2">
    <Menu.Item>View logs</Menu.Item>
    <Menu.Item mnuOnSelect={onRedeploy}>Redeploy</Menu.Item>
  </Menu.List>
);

function Deploy() {
  return (
    <>
      <ContextMenu>
        <ContextMenu.Trigger>
          <article id="dpl_8Qv2" onContextMenu={onRowContextMenu}>
            <a href="#8Qv2">Keep the basket</a>
            <input aria-label="Note" />
            <Menu>
              <Menu.Trigger>
                <button type="button">More</button>
              </Menu.Trigger>
              <Menu.List>
                <Menu.Item>Archive</Menu.Item>
              </Menu.List>
            </Menu>
          </article>
        </ContextMenu.Trigger>
        <Actions />
      </ContextMenu>
      <button type="button">After</button>
    </>
  );
}

let unmount: () => void = () => undefined;
afterEach(() => {
  unmount();
  vi.clearAllMocks();
});

const mount = (ui: React.ReactElement = <Deploy />) => {
  ({ unmount } = render(ui));
};

const rightClick = (target: Element, x = 40, y = 30) => {
  const event = new MouseEvent('contextmenu', {
    bubbles: true,
    cancelable: true,
    clientX: x,
    clientY: y,
  });
  React.act(() => {
    target.dispatchEvent(event);
  });
  return event;
};

const link = () => byText('Keep the basket');
const article = () => document.querySelector('article')!;
const focusedText = () => document.activeElement!.textContent;

describe('ContextMenu', () => {
  it('a right-click opens the list instead of the browser’s menu, no item highlighted', () => {
    mount();
    expect(article().dataset.state).toBe('closed');

    const event = rightClick(article());
    expect(event.defaultPrevented).toBe(true);
    const menu = byRole('menu')!;
    expect(menu.getAttribute('aria-label')).toBe('Deploy 8Qv2');
    expect(document.activeElement).toBe(menu);
    expect(article().dataset.state).toBe('open');
    // the element keeps what is its own
    expect(article().id).toBe('dpl_8Qv2');
    expect(onRowContextMenu).toHaveBeenCalledTimes(1);

    press(menu, 'ArrowUp');
    expect(focusedText()).toBe('Redeploy');
    press(document.activeElement!, 'ArrowDown');
    expect(focusedText()).toBe('View logs');
  });

  it.each([
    ['ContextMenu', {}],
    ['F10', { shiftKey: true }],
  ])(
    'the keyboard: %s on something focused inside, the focus comes back to it',
    (key, init) => {
      mount();
      link().focus();
      expect(press(link(), key, init).defaultPrevented).toBe(true);
      expect(focusedText()).toBe('View logs');
      // an `onContextMenu` of the app runs for it too
      expect(onRowContextMenu).toHaveBeenCalledTimes(1);

      press(document.activeElement!, 'Escape');
      expect(byRole('menu')).toBeNull();
      expect(document.activeElement).toBe(link());

      press(link(), key, init);
      click(byText('Redeploy'));
      expect(onRedeploy).toHaveBeenCalledTimes(1);
      expect(byRole('menu')).toBeNull();
      expect(document.activeElement).toBe(link());
    },
  );

  it('F10 alone is the browser’s', () => {
    mount();
    expect(press(link(), 'F10').defaultPrevented).toBe(false);
    expect(byRole('menu')).toBeNull();
  });

  it('Tab closes it and moves on from the element it was opened on', () => {
    mount();
    link().focus();
    press(link(), 'ContextMenu');
    expect(press(document.activeElement!, 'Tab').defaultPrevented).toBe(false);
    expect(byRole('menu')).toBeNull();
    expect(document.activeElement).toBe(link());
  });

  it('a press on the element itself closes it too', () => {
    mount();
    rightClick(article());
    pointerDown(article());
    expect(byRole('menu')).toBeNull();
  });

  it('leaves the browser its menu in a field and in a menu inside', () => {
    mount();
    const input = document.querySelector('input')!;
    expect(rightClick(input).defaultPrevented).toBe(false);
    expect(press(input, 'ContextMenu').defaultPrevented).toBe(false);

    click(byText('More'));
    expect(rightClick(byText('Archive')).defaultPrevented).toBe(false);
    expect(byRole('menu')!.getAttribute('aria-label')).toBeNull();
  });

  it('none of the browser over its own list', () => {
    mount();
    rightClick(article());
    expect(rightClick(byText('Redeploy')).defaultPrevented).toBe(true);
    expect(byRole('menu')).not.toBeNull();
  });

  it('on a table row the list is next to the table, not among its rows', () => {
    const onError = vi.spyOn(console, 'error').mockImplementation(() => {});
    mount(
      <section>
        <table>
          <tbody>
            <ContextMenu>
              <ContextMenu.Trigger>
                <tr>
                  <td>Keep the basket</td>
                </tr>
              </ContextMenu.Trigger>
              <Actions />
            </ContextMenu>
          </tbody>
        </table>
      </section>,
    );
    rightClick(byText('Keep the basket'));
    expect(byRole('menu')!.parentElement!.tagName).toBe('SECTION');
    click(byText('Redeploy'));
    expect(onRedeploy).toHaveBeenCalledTimes(1);
    expect(onError).not.toHaveBeenCalled();
    onError.mockRestore();
  });
});
