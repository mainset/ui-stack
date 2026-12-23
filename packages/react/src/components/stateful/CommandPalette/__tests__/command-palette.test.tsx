// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  allByRole,
  at,
  byRole,
  byText,
  click,
  nextFrame,
  press,
  render,
  typeText,
} from '../../../../../test/dom.js';
import { MainSetProvider } from '../../../../containers/MainSetContext/MainSetProvider.js';
import { useOverlay } from '../../../../containers/index.mjs';
import { Dialog } from '../../Dialog/index.mjs';
import type { CommandPaletteItem, CommandPaletteProps } from '../index.mjs';
import { CommandPalette } from '../index.mjs';

const onDeploy = vi.fn();
// NOTE: jsdom can't navigate
const onLinkClick = vi.fn((event: React.MouseEvent) => event.preventDefault());
const AppLink = (props: React.ComponentProps<'a'>) => (
  <a {...props} data-router onClick={onLinkClick} />
);

const ITEMS: CommandPaletteItem[] = [
  { id: 'deploys', label: 'Deploys', group: 'Go to', href: '/deploys' },
  {
    id: 'variables',
    label: 'Variables',
    group: 'Go to',
    href: '/variables',
    keywords: ['secrets', 'env'],
  },
  {
    id: 'deploy',
    label: 'New deploy',
    group: 'Actions',
    shortcut: ['D'],
    onSelect: onDeploy,
  },
];

function Page(props: Partial<CommandPaletteProps>) {
  const palette = useOverlay('commands');

  return (
    <>
      <button type="button" onClick={palette.open}>
        Search
      </button>
      <CommandPalette
        cmdId="commands"
        cmdItems={ITEMS}
        cmdLinkAs={AppLink}
        {...props}
      />
    </>
  );
}

let unmount: () => void = () => undefined;
afterEach(() => {
  unmount();
  vi.clearAllMocks();
});

const searchButton = () => byText('Search') as HTMLButtonElement;
const input = () => byRole('combobox') as HTMLInputElement;
const optionTexts = () =>
  allByRole('option').map((option) => option.textContent);
const activeText = () =>
  document.getElementById(input().getAttribute('aria-activedescendant') ?? '')
    ?.textContent;

const open = async (
  props: Partial<CommandPaletteProps> = {},
  children?: React.ReactNode,
) => {
  const rendered = render(
    <MainSetProvider>
      <Page {...props} />
      {children}
    </MainSetProvider>,
  );
  ({ unmount } = rendered);
  searchButton().focus();
  click(searchButton());
  await nextFrame();
  return rendered;
};

describe('CommandPalette', () => {
  it('a dialog on its field: a combobox over a listbox that is always there', async () => {
    await open();
    const dialog = byRole('dialog')!;
    expect(dialog.getAttribute('aria-label')).toBe('Command palette');
    expect(dialog.className).toContain('ms-command-palette');
    expect(document.activeElement).toBe(input());
    expect(input().getAttribute('aria-label')).toBe('Search…');
    expect(input().getAttribute('aria-expanded')).toBe('true');
    expect(input().getAttribute('aria-controls')).toBe(byRole('listbox')!.id);
    expect(
      allByRole('group').map((group) => group.firstElementChild!.textContent),
    ).toEqual(['Go to', 'Actions']);

    // the highlighted row is the selected one, none has a check mark
    expect(activeText()).toBe('Deploys');
    expect(at(allByRole('option'), 0).getAttribute('aria-selected')).toBe(
      'true',
    );
    expect(dialog.querySelector('.ms-menu__item-indicator')).toBeNull();
    expect(at(allByRole('option'), 2).querySelector('kbd')!.textContent).toBe(
      'D',
    );
  });

  it('finds by the label and the keywords, always from the first result', async () => {
    await open();
    press(input(), 'ArrowDown');
    expect(activeText()).toBe('Variables');

    typeText(input(), 'dep');
    expect(optionTexts()).toEqual(['Deploys', 'New deployD']);
    expect(activeText()).toBe('Deploys');
    expect(byRole('status')!.textContent).toBe('2 results');
    typeText(input(), 'SECRETS');
    expect(optionTexts()).toEqual(['Variables']);
    typeText(input(), 'kubernetes');
    expect(byText('No results', byRole('dialog')!)).toBeTruthy();
    expect(press(input(), 'Enter').defaultPrevented).toBe(true);
    expect(byRole('dialog')).not.toBeNull();
  });

  it('Enter runs a command once the palette is closed and the focus is back', async () => {
    let focusedThen: Element | null = null;
    onDeploy.mockImplementation(() => {
      focusedThen = document.activeElement;
    });
    await open();
    press(input(), 'ArrowUp');
    press(input(), 'Enter');
    expect(onDeploy).toHaveBeenCalledTimes(1);
    expect(byRole('dialog')).toBeNull();
    expect(focusedThen).toBe(searchButton());
  });

  it('a dialog opened by a command gives the focus back to the page', async () => {
    const Rename = () => {
      const rename = useOverlay('rename');
      onDeploy.mockImplementation(rename.open);

      return (
        <Dialog dlgId="rename" aria-label="Rename">
          <button type="button">Save</button>
        </Dialog>
      );
    };

    await open({}, <Rename />);
    press(input(), 'End');
    press(input(), 'Enter');
    await nextFrame();
    expect(document.activeElement!.textContent).toBe('Save');
    press(document.activeElement!, 'Escape');
    expect(document.activeElement).toBe(searchButton());
  });

  it('items with an href are links, of the router too; a new tab keeps it open', async () => {
    await open();
    const link = at(allByRole('option'), 0);
    expect(link.tagName).toBe('A');
    expect(link.getAttribute('href')).toBe('/deploys');
    expect(link.tabIndex).toBe(-1);
    expect(link.hasAttribute('data-router')).toBe(true);

    press(input(), 'Enter', { metaKey: true });
    expect(at(onLinkClick.mock.calls, 0)[0].metaKey).toBe(true);
    expect(byRole('dialog')).not.toBeNull();

    press(input(), 'Enter');
    expect(onLinkClick).toHaveBeenCalledTimes(2);
    expect(byRole('dialog')).toBeNull();
  });

  it('starts over with each opening; Escape and the × close it', async () => {
    await open();
    typeText(input(), 'dep');
    press(input(), 'Escape');
    expect(byRole('dialog')).toBeNull();

    click(searchButton());
    expect(input().value).toBe('');
    click(document.querySelector('[aria-label="Close"]')!);
    expect(byRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(searchButton());
  });

  it('shows results from the app as they are, the text is the app’s', async () => {
    const onQueryChange = vi.fn();
    const onOpenChange = vi.fn();
    const remote = {
      cmdIsOpen: true,
      cmdOnOpenChange: onOpenChange,
      cmdFilter: null,
      cmdOnQueryChange: onQueryChange,
    };
    const { rerender } = await open({ ...remote, cmdQuery: '', cmdItems: [] });
    const update = (props: Partial<CommandPaletteProps>) =>
      rerender(
        <MainSetProvider>
          <Page {...remote} {...props} />
        </MainSetProvider>,
      );

    typeText(input(), 'inv');
    expect(onQueryChange).toHaveBeenLastCalledWith('inv');
    update({ cmdQuery: 'inv', cmdItems: [], cmdIsLoading: true });
    // NOTE: the spinner, hidden from assistive tech, is a `status` too
    expect(at(allByRole('status'), -1).textContent).toBe('Loading…');

    // stale results: Enter doesn't take the first of them
    update({ cmdQuery: 'invo', cmdIsLoading: true });
    expect(optionTexts()).toHaveLength(3);
    press(input(), 'Enter');
    expect(onOpenChange).not.toHaveBeenCalled();

    update({ cmdQuery: 'invo' });
    press(input(), 'Enter');
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    update({ cmdQuery: 'invo', cmdIsOpen: false });
    expect(onQueryChange).toHaveBeenLastCalledWith('');
  });
});
