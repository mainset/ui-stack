'use client';

import {
  COMMAND_PALETTE__CLASS_NAME_CONFIG,
  MENU__CLASS_NAME_CONFIG,
  cnx,
} from '@mainset/ui-core';
import React from 'react';
import { flushSync } from 'react-dom';

import { Spinner } from '../../../elements/Spinner/index.mjs';
import { VisuallyHidden } from '../../../elements/VisuallyHidden/index.mjs';
import { isComposing } from '../../../elements/utils/index.mjs';
import type { DialogProps } from '../Dialog/index.mjs';
import { Dialog, useDialog } from '../Dialog/index.mjs';
import type { ListboxRowOption } from '../Listbox/index.mjs';
import { Listbox, getListboxMessages, useListbox } from '../Listbox/index.mjs';
import { searchByText } from '../utils/search-by-text.mjs';

const { baseClass: COMMAND_PALETTE } = COMMAND_PALETTE__CLASS_NAME_CONFIG;
const { baseClass: MENU } = MENU__CLASS_NAME_CONFIG;

type CommandPaletteItem = Omit<ListboxRowOption, 'isDisabled'> & {
  /** Unique among the items */
  id: string;
  /** Other words it's found by, not shown */
  keywords?: readonly string[] | undefined;
  /** Runs once the palette is closed; an item with an `href` is a link, with or without it */
  onSelect?: (() => void) | undefined;
};

type CommandPaletteFilter = (
  items: readonly CommandPaletteItem[],
  query: string,
) => readonly CommandPaletteItem[];

interface CommandPaletteContentProps {
  /**
   * What can be done or opened: `id`, `label`, and optionally `group`, `icon`, `description`,
   * `keywords`, `shortcut` (the keys that do the same, shown at the end), `href` or `onSelect`.
   * Keep the array stable between renders (a constant, state, `useMemo`)
   */
  cmdItems: readonly CommandPaletteItem[];
  /** What an item with an `href` is, a router's link for example; it receives the `href` @default 'a' */
  cmdLinkAs?: React.ElementType | undefined;
  /** The typed text (controlled), for results the app loads; pair it with {cmdOnQueryChange} */
  cmdQuery?: string | undefined;
  /** The typed text changed; `''` once the palette is closed */
  cmdOnQueryChange?: ((query: string) => void) | undefined;
  /**
   * The items to show for a typed text. `null`: {cmdItems} are the results already
   * @default those with every typed word in the label or the `keywords`, word starts first
   */
  cmdFilter?: CommandPaletteFilter | null | undefined;
  /** The app is loading results: a spinner in the field, {cmdLoadingLabel} while there are none */
  cmdIsLoading?: boolean | undefined;
  /** Names the field too @default 'Search…' */
  cmdPlaceholder?: string | undefined;
  /** @default 'No results' */
  cmdEmptyLabel?: string | undefined;
  /** @default 'Loading…' */
  cmdLoadingLabel?: string | undefined;
  /** The × @default 'Close' */
  cmdCloseLabel?: string | undefined;
  /** Announced as one types @default (count) => `${count} results` */
  cmdGetResultsLabel?: ((count: number) => string) | undefined;
}

type CommandPaletteProps = Omit<
  DialogProps,
  | 'children'
  | 'dlgId'
  | 'dlgIsOpen'
  | 'dlgOnOpenChange'
  | 'dlgRole'
  | 'dlgIsBackdropDismissable'
  | 'dlgSize'
> &
  CommandPaletteContentProps & {
    /** Opens it from anywhere: `useOverlay(cmdId).open()`, when {cmdIsOpen} isn't given */
    cmdId?: string | undefined;
    /** Controlled open state */
    cmdIsOpen?: boolean | undefined;
    /** Escape, a backdrop click, the × or a chosen item asks to close: `false` */
    cmdOnOpenChange?: ((isOpen: boolean) => void) | undefined;
    /** The dialog's name for assistive tech @default 'Command palette' */
    cmdLabel?: string | undefined;
  };

const getItemId = (item: CommandPaletteItem) => item.id;

const filterByLabelAndKeywords: CommandPaletteFilter = (items, query) =>
  searchByText(items, query, ({ label, keywords = [] }) =>
    [label, ...keywords].join(' '),
  );

// NOTE: mounted only while the palette is open, so every opening starts with an empty search
function CommandPaletteContent({
  cmdItems,
  cmdLinkAs,
  cmdQuery,
  cmdOnQueryChange,
  cmdFilter = filterByLabelAndKeywords,
  cmdIsLoading = false,
  cmdPlaceholder = 'Search…',
  cmdEmptyLabel,
  cmdLoadingLabel,
  cmdCloseLabel = 'Close',
  cmdGetResultsLabel,
}: CommandPaletteContentProps) {
  const { dismiss } = useDialog();
  const listRef = React.useRef<HTMLDivElement | null>(null);

  const [uncontrolledQuery, setUncontrolledQuery] = React.useState('');
  const query = cmdQuery ?? uncontrolledQuery;
  const setQuery = (nextQuery: string) => {
    if (cmdQuery === undefined) setUncontrolledQuery(nextQuery);
    cmdOnQueryChange?.(nextQuery);
  };

  // The app's text starts over with the next opening as well
  const clearQueryRef = React.useRef<() => void>(() => undefined);
  React.useLayoutEffect(() => {
    clearQueryRef.current = () => {
      if (query) cmdOnQueryChange?.('');
    };
  });
  React.useEffect(() => () => clearQueryRef.current(), []);

  const foundItems = React.useMemo(
    () => (cmdFilter && query ? cmdFilter(cmdItems, query) : cmdItems),
    [cmdFilter, cmdItems, query],
  );
  const listbox = useListbox({
    options: foundItems,
    getKey: getItemId,
    // NOTE: the app's results of the previous text stay listed while the next ones load; Enter
    // mustn't run one of them unless the person moved to it
    isDefaultFirst: !(cmdIsLoading && query && cmdFilter === null),
  });
  const { message, announcement } = getListboxMessages({
    rowCount: foundItems.length,
    resultCount: foundItems.length,
    query,
    isLoading: cmdIsLoading,
    emptyLabel: cmdEmptyLabel,
    loadingLabel: cmdLoadingLabel,
    getResultsLabel: cmdGetResultsLabel,
  });

  const handleSelect = (item: CommandPaletteItem, event: React.MouseEvent) => {
    // NOTE: the browser opens the link in a new tab or window, the palette stays for the next one
    if (
      item.href !== undefined &&
      (event.metaKey || event.ctrlKey || event.shiftKey)
    )
      return;

    // !IMPORTANT: closed first, so the focus is back where it was: a dialog that the command
    // opens notes it as the place to return to, not this input
    flushSync(dismiss);
    item.onSelect?.();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (isComposing(event)) return;

    if (event.key === 'Enter') {
      // NOTE: a click, so a link navigates by itself (and opens a tab with ⌘ or Ctrl held)
      const row = listbox.active && document.getElementById(listbox.active.id);
      row?.dispatchEvent(
        new MouseEvent('click', {
          bubbles: true,
          cancelable: true,
          metaKey: event.metaKey,
          ctrlKey: event.ctrlKey,
          shiftKey: event.shiftKey,
        }),
      );
    } else if (!listbox.moveByKey(event)) return;

    event.preventDefault();
  };

  return (
    <>
      <div className={`${COMMAND_PALETTE}__search`}>
        {cmdIsLoading ? (
          <Spinner spnSize="sm" aria-hidden="true" />
        ) : (
          <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
            focusable="false"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            <path d="M12 7A5 5 0 1 1 2 7a5 5 0 0 1 10 0zM10.75 10.75L14 14" />
          </svg>
        )}
        <input
          type="text"
          role="combobox"
          className={`${COMMAND_PALETTE}__input`}
          aria-label={cmdPlaceholder}
          aria-autocomplete="list"
          aria-expanded="true"
          aria-controls={listbox.id}
          aria-activedescendant={listbox.active?.id}
          placeholder={cmdPlaceholder}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          data-autofocus
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            // The first result again
            listbox.setActiveKey(null);
          }}
          onKeyDown={handleKeyDown}
        />
        <Dialog.CloseButton btnSize="xs" aria-label={cmdCloseLabel} />
      </div>
      <div
        ref={listRef}
        className={`${COMMAND_PALETTE}__list`}
        // NOTE: a browser makes a scrolling element without focusable content a Tab stop of its own
        tabIndex={-1}
        // NOTE: a press on it leaves the focus in the input
        onMouseDown={(event) => event.preventDefault()}
      >
        <Listbox
          id={listbox.id}
          aria-label={cmdPlaceholder}
          groups={listbox.groups}
          active={listbox.active}
          onActiveChange={listbox.setActiveKey}
          onSelect={handleSelect}
          linkAs={cmdLinkAs}
          scrollRef={listRef}
          isPlaced
        />
        {message && <p className={`${MENU}__message`}>{message}</p>}
      </div>
      <VisuallyHidden role="status">{announcement}</VisuallyHidden>
    </>
  );
}

/**
 * A search over everything one can do or open here (⌘K): a dialog with a field on top and grouped
 * results, by the keyboard model of a `Combobox`. Open it by id from anywhere under the
 * `MainSetProvider`, or control it, as a `Dialog`; `useHotkey('mod+k', …)` gives it its keys.
 *
 * @example
 * const palette = useOverlay('commands');
 * useHotkey('mod+k', palette.toggle);
 *
 * <CommandPalette
 *   cmdId="commands"
 *   cmdItems={[
 *     { id: 'deploys', label: 'Deploys', group: 'Go to', href: '/deploys' },
 *     { id: 'deploy', label: 'New deploy', group: 'Do', onSelect: startDeploy },
 *   ]}
 * />
 */
function CommandPalette({
  cmdId,
  cmdIsOpen,
  cmdOnOpenChange,
  cmdLabel = 'Command palette',
  cmdItems,
  cmdLinkAs,
  cmdQuery,
  cmdOnQueryChange,
  cmdFilter,
  cmdIsLoading,
  cmdPlaceholder,
  cmdEmptyLabel,
  cmdLoadingLabel,
  cmdCloseLabel,
  cmdGetResultsLabel,
  className,
  ...props
}: CommandPaletteProps) {
  return (
    <Dialog
      dlgId={cmdId}
      dlgIsOpen={cmdIsOpen}
      dlgOnOpenChange={cmdOnOpenChange}
      aria-label={cmdLabel}
      className={cnx(className, COMMAND_PALETTE)}
      {...props}
    >
      <CommandPaletteContent
        cmdItems={cmdItems}
        cmdLinkAs={cmdLinkAs}
        cmdQuery={cmdQuery}
        cmdOnQueryChange={cmdOnQueryChange}
        cmdFilter={cmdFilter}
        cmdIsLoading={cmdIsLoading}
        cmdPlaceholder={cmdPlaceholder}
        cmdEmptyLabel={cmdEmptyLabel}
        cmdLoadingLabel={cmdLoadingLabel}
        cmdCloseLabel={cmdCloseLabel}
        cmdGetResultsLabel={cmdGetResultsLabel}
      />
    </Dialog>
  );
}

export { CommandPalette };
export type { CommandPaletteFilter, CommandPaletteItem, CommandPaletteProps };
