'use client';

import React from 'react';

/** What a row of a listbox shows; `Combobox` and `CommandPalette` build theirs on it */
interface ListboxOption {
  label: string;
  /** A second line, in small muted text */
  description?: string | undefined;
  /** Decorative, before the label */
  icon?: React.ReactNode;
  /** The label of the group it's listed in */
  group?: string | undefined;
  /** Shown, never chosen; the arrow keys pass over it */
  isDisabled?: boolean | undefined;
}

interface ListboxEntry<T extends ListboxOption = ListboxOption> {
  key: string;
  /** The row's DOM id, for `aria-activedescendant` */
  id: string;
  option: T;
}

interface ListboxGroup<T extends ListboxOption = ListboxOption> {
  label: string | undefined;
  entries: ListboxEntry<T>[];
}

type ListboxMoveKey = 'ArrowDown' | 'ArrowUp' | 'Home' | 'End';

/** Groups in the order of their first option, each option in the order it came */
function groupOptions<T extends ListboxOption>(
  options: readonly T[],
  getKey: (option: T) => string,
  listboxId: string,
): ListboxGroup<T>[] {
  const groups = new Map<string | undefined, ListboxGroup<T>>();

  options.forEach((option) => {
    const key = getKey(option);
    const group = groups.get(option.group) ?? {
      label: option.group,
      entries: [],
    };
    group.entries.push({
      key,
      // NOTE: encoded, an id has no spaces
      id: `${listboxId}-${encodeURIComponent(key)}`,
      option,
    });
    groups.set(option.group, group);
  });

  return [...groups.values()];
}

/**
 * The keyboard model of a listbox whose focus stays in an input (`aria-activedescendant`):
 * which row is the active one, and where the arrow keys take it. The active row is the one the
 * person moved to, while it's still listed; else {defaultKey}; else the first one, unless
 * {isDefaultFirst} is off.
 */
function useListbox<T extends ListboxOption>({
  options,
  getKey,
  defaultKey,
  isDefaultFirst = true,
}: {
  /** The options shown, after any filter */
  options: readonly T[];
  /** NOTE: a stable function: the rows are built again with it */
  getKey: (option: T) => string;
  defaultKey?: string | undefined;
  isDefaultFirst?: boolean | undefined;
}) {
  const id = React.useId();
  const [movedToKey, setActiveKey] = React.useState<string | null>(null);

  const groups = React.useMemo(
    () => groupOptions(options, getKey, id),
    [options, getKey, id],
  );
  // What the arrow keys walk through, in the order it's shown
  const entries = React.useMemo(
    () =>
      groups
        .flatMap((group) => group.entries)
        .filter((entry) => !entry.option.isDisabled),
    [groups],
  );

  const findEntry = (key: string | null | undefined) =>
    entries.find((entry) => entry.key === key);
  const active =
    findEntry(movedToKey) ??
    findEntry(defaultKey) ??
    (isDefaultFirst ? entries[0] : undefined);

  /** Moves from the active row, past the ends to the other one */
  const move = (key: ListboxMoveKey) => {
    const lastIndex = entries.length - 1;
    const index = active ? entries.indexOf(active) : -1;
    const nextIndex = {
      ArrowDown: index === lastIndex ? 0 : index + 1,
      ArrowUp: index <= 0 ? lastIndex : index - 1,
      Home: 0,
      End: lastIndex,
    }[key];

    setActiveKey(entries[nextIndex]?.key ?? null);
  };

  return { id, groups, entries, active, setActiveKey, move };
}

export { useListbox };
export type { ListboxEntry, ListboxGroup, ListboxMoveKey, ListboxOption };
