'use client';

import React from 'react';

import type {
  FloatingAlign,
  FloatingSide,
} from '../utils/use-floating-position.mjs';
import { useFloatingPosition } from '../utils/use-floating-position.mjs';

/** What gets the focus as it opens: an item, or the list with none highlighted yet */
type MenuInitialFocus = 'first' | 'last' | 'list';

interface MenuContextValue {
  /** Opened on what it's about (`ContextMenu`), not by a menu button */
  isContextMenu: boolean;
  isOpen: boolean;
  open: (initialFocus: MenuInitialFocus) => void;
  /** Closes it; `returnFocus` gives the focus back (Escape, a selection) */
  close: (returnFocus: boolean) => void;
  initialFocus: MenuInitialFocus;
  triggerId: string;
  listId: string;
  /** The menu button: it toggles, so a press on it isn't one outside */
  triggerRef: React.RefObject<HTMLElement | null>;
  /** What had the focus when a context menu opened; a menu button gets it back itself */
  returnFocusRef: React.RefObject<HTMLElement | null>;
  /** Where the list renders, when it isn't right here */
  container: Element | null;
  setContainer: (container: Element | null) => void;
  floating: ReturnType<typeof useFloatingPosition>;
}

const MenuContext = React.createContext<MenuContextValue | null>(null);

const useMenu = () => {
  const context = React.useContext(MenuContext);

  if (!context) {
    throw new Error('Menu parts must be used within a <Menu> or <ContextMenu>');
  }

  return context;
};

/** The state behind `Menu` and `ContextMenu`: they differ in what opens the list, and where */
function useMenuState({
  isContextMenu = false,
  isOpen: controlledIsOpen,
  onOpenChange,
  side,
  align,
  distance,
}: {
  isContextMenu?: boolean | undefined;
  isOpen?: boolean | undefined;
  onOpenChange?: ((isOpen: boolean) => void) | undefined;
  side: FloatingSide;
  align: FloatingAlign;
  distance: number;
}) {
  const [uncontrolledIsOpen, setUncontrolledIsOpen] = React.useState(false);
  const [initialFocus, setInitialFocus] =
    React.useState<MenuInitialFocus>('first');
  const [container, setContainer] = React.useState<Element | null>(null);
  const isOpen = controlledIsOpen ?? uncontrolledIsOpen;
  const baseId = React.useId();
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const returnFocusRef = React.useRef<HTMLElement | null>(null);
  const floating = useFloatingPosition({ isOpen, side, align, distance });

  const setIsOpen = React.useCallback(
    (nextIsOpen: boolean) => {
      if (controlledIsOpen === undefined) setUncontrolledIsOpen(nextIsOpen);
      onOpenChange?.(nextIsOpen);
    },
    [controlledIsOpen, onOpenChange],
  );

  return React.useMemo<MenuContextValue>(
    () => ({
      isContextMenu,
      isOpen,
      open(nextInitialFocus) {
        setInitialFocus(nextInitialFocus);
        setIsOpen(true);
      },
      close(returnFocus) {
        setIsOpen(false);
        if (returnFocus)
          (triggerRef.current ?? returnFocusRef.current)?.focus();
      },
      initialFocus,
      triggerId: `${baseId}-trigger`,
      listId: `${baseId}-list`,
      triggerRef,
      returnFocusRef,
      container,
      setContainer,
      floating,
    }),
    [
      isContextMenu,
      isOpen,
      setIsOpen,
      initialFocus,
      baseId,
      container,
      floating,
    ],
  );
}

export { MenuContext, useMenu, useMenuState };
export type { MenuContextValue, MenuInitialFocus };
