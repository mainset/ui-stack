'use client';

import React from 'react';

interface UseRowSelectionOptions<Id extends string | number> {
  /** The ids of the rows on the page now, in their order */
  ids: readonly Id[];
}

/**
 * Which rows of a list are selected. An id that leaves the list (deleted, filtered out, another
 * page) leaves the selection for good, so an action never reaches a row nobody sees.
 *
 * @example
 * const selection = useRowSelection({ ids: invoices.map(({ id }) => id) });
 */
function useRowSelection<Id extends string | number>({
  ids,
}: UseRowSelectionOptions<Id>) {
  const [selected, setSelected] = React.useState<ReadonlySet<Id>>(new Set());
  // The row a range starts from: the last one toggled
  const rangeStartRef = React.useRef<Id | null>(null);

  const selectedIds = ids.filter((id) => selected.has(id));
  // NOTE: while rendering, not in an effect: nothing ever shows or gets the ids that left
  if (selectedIds.length < selected.size) setSelected(new Set(selectedIds));

  const isAllSelected = ids.length > 0 && selectedIds.length === ids.length;

  /** With `isRange` (Shift was held): all from the last toggled one to this, like this one */
  function toggle(id: Id, isRange = false) {
    const start = isRange
      ? ids.findIndex((each) => each === rangeStartRef.current)
      : -1;
    const end = ids.indexOf(id);
    const toggledIds =
      start < 0 || end < 0
        ? [id]
        : ids.slice(Math.min(start, end), Math.max(start, end) + 1);
    rangeStartRef.current = id;

    setSelected((previous) => {
      const next = new Set(previous);
      const isSelecting = !previous.has(id);
      toggledIds.forEach((each) =>
        isSelecting ? next.add(each) : next.delete(each),
      );
      return next;
    });
  }

  return {
    /** In the order of the list */
    selectedIds,
    isSelected: (id: Id) => selected.has(id),
    isAllSelected,
    /** Some, but not all: the header checkbox is indeterminate */
    isSomeSelected: selectedIds.length > 0 && !isAllSelected,
    toggle,
    /** Selects all, or none when all are selected */
    toggleAll: () => setSelected(new Set(isAllSelected ? [] : ids)),
    clear: () => setSelected(new Set()),
  };
}

export { useRowSelection };
export type { UseRowSelectionOptions };
