'use client';

import React from 'react';

import { isTypingField } from '../../../elements/utils/index.mjs';
import { MenuContext, useMenu, useMenuState } from '../Menu/index.mjs';
import { useTriggerElement } from '../utils/use-trigger-props.mjs';

/** A point on {element} for the menu to open at: it moves with the element as the page scrolls */
function createPointReference(element: Element, x: number, y: number) {
  const startRect = element.getBoundingClientRect();

  return {
    contextElement: element,
    getBoundingClientRect() {
      const rect = element.getBoundingClientRect();

      return new DOMRect(
        x + rect.left - startRect.left,
        y + rect.top - startRect.top,
        0,
        0,
      );
    },
  };
}

/** Whether a press on {target} is about {trigger} */
const isForTrigger = (trigger: HTMLElement, target: Element) =>
  // NOTE: React's events also come from what is portaled out of it, a dialog for example
  trigger.contains(target) &&
  target.closest('[role="menu"]') === null &&
  // NOTE: a field keeps the browser's own menu: paste, spelling
  !isTypingField(target);

interface ContextMenuProps {
  /** A `ContextMenu.Trigger` and a `Menu.List` */
  children?: React.ReactNode;
}

/**
 * The menu of a thing itself (a row, a card, a file): the list and items of a `Menu`, opened at
 * the pointer by a right-click or a long press, or at the focused element by the Menu key or
 * Shift+F10. Nothing on the page says it's there, and some touch browsers never open it: whatever
 * is in it must be reachable elsewhere too, by a "…" `Menu` on the same thing for example.
 *
 * @example
 * <ContextMenu>
 *   <ContextMenu.Trigger>
 *     <Table.Row>…</Table.Row>
 *   </ContextMenu.Trigger>
 *   <Menu.List aria-label="Deploy dpl_8Qv2">
 *     <Menu.Item mnuOnSelect={redeploy}>Redeploy</Menu.Item>
 *   </Menu.List>
 * </ContextMenu>
 */
function ContextMenuRoot({ children }: ContextMenuProps) {
  const context = useMenuState({
    isContextMenu: true,
    side: 'bottom',
    align: 'start',
    distance: 0,
  });

  return (
    <MenuContext.Provider value={context}>{children}</MenuContext.Provider>
  );
}

/** Wraps the one element the menu is about; `data-state="open"` on it while the menu is open */
function ContextMenuTrigger({ children }: { children: React.ReactElement }) {
  const { isOpen, open, returnFocusRef, setContainer, floating } = useMenu();
  const triggerRef = React.useRef<HTMLElement | null>(null);
  // Set while the event below is the keyboard's
  const focusedElementRef = React.useRef<Element | null>(null);

  return useTriggerElement(
    children,
    triggerRef,
    { 'data-state': isOpen ? 'open' : 'closed' },
    {
      onContextMenu(event) {
        const trigger = triggerRef.current;
        if (!trigger || !isForTrigger(trigger, event.target as Element)) return;
        event.preventDefault();

        const { clientX, clientY } = event as React.MouseEvent;
        const focusedElement = focusedElementRef.current;
        floating.refs.setReference(
          focusedElement ?? createPointReference(trigger, clientX, clientY),
        );
        // NOTE: a `<div>` isn't allowed among the rows of a table, so then it goes next to the table
        setContainer(trigger.closest('table')?.parentElement ?? null);

        // NOTE: not an item of a menu that is just closing
        const { activeElement } = document;
        if (
          activeElement instanceof HTMLElement &&
          !activeElement.closest('[role="menu"]')
        ) {
          returnFocusRef.current = activeElement;
        }

        open(focusedElement ? 'first' : 'list');
      },
      onKeyDown(event) {
        const { key, shiftKey } = event as React.KeyboardEvent;
        const isMenuKey = key === 'ContextMenu' || (key === 'F10' && shiftKey);
        const trigger = triggerRef.current;
        const focusedElement = event.target as Element;
        if (!isMenuKey || !trigger || !isForTrigger(trigger, focusedElement))
          return;
        event.preventDefault();

        // NOTE: sent by us, as browsers don't agree when to (on a Mac never); through the element,
        // so an `onContextMenu` inside runs for the keyboard as well
        const { left, bottom } = focusedElement.getBoundingClientRect();
        focusedElementRef.current = focusedElement;
        focusedElement.dispatchEvent(
          new MouseEvent('contextmenu', {
            bubbles: true,
            cancelable: true,
            clientX: left,
            clientY: bottom,
          }),
        );
        focusedElementRef.current = null;
      },
    },
  );
}

const ContextMenu = Object.assign(ContextMenuRoot, {
  Trigger: ContextMenuTrigger,
});

export { ContextMenu };
export type { ContextMenuProps };
