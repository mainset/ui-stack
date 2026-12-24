import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * A data table: `ms-table-wrapper` (scrolls a wide table, and holds the sticky header) >
 * `table.ms-table` with `caption`, `thead`, `tbody`, `tfoot`. A selected row is
 * `tr[aria-selected="true"]`; a sortable column header holds a `__sort` button with a
 * `__sort-icon`, its direction read from the `th`'s `aria-sort`.
 * A selectable row starts with a `__selection` cell, its checkbox in a `label.__selection-target`.
 * Stacked, a cell with a `data-label` shows it before its `__value`.
 * NOTE: `--stacked-below-*` changes `display`, and with it browsers drop the table's semantics:
 * its parts need their ARIA roles in the markup (`table`, `rowgroup`, `row`, `cell`…).
 */
const TABLE__CLASS_NAME_CONFIG = {
  baseClass: 'ms-table',
  classNameDefinitionByPropName: {
    // boolean
    tblIsStriped: {
      modifier: 'striped',
      options: [true, false],
    },
    tblIsHoverable: {
      modifier: 'hoverable',
      options: [true, false],
    },
    // a line around every cell, not only between rows
    tblIsBordered: {
      modifier: 'bordered',
      options: [true, false],
    },
    // the header row stays at the top of the scrolling `ms-table-wrapper`
    tblIsStickyHeader: {
      modifier: 'sticky-header',
      options: [true, false],
    },
    // value-mapped
    tblSize: {
      modifier: 'size',
      options: ['sm', 'base', 'lg'],
      defaultValue: 'base',
    },
    // below this breakpoint every row is a block of "label: value" lines
    tblStackedBelow: {
      modifier: 'stacked-below',
      options: ['sm', 'md', 'lg'],
    },
  },
} as const satisfies ClassNameFromPropConfig;

/** `ms-table__cell--align-*` on a `th` / `td`: numbers line up at the end */
const TABLE_CELL__CLASS_NAME_CONFIG = {
  baseClass: 'ms-table__cell',
  classNameDefinitionByPropName: {
    // value-mapped
    tblAlign: {
      modifier: 'align',
      options: ['start', 'center', 'end'],
    },
  },
} as const satisfies ClassNameFromPropConfig;

/** Scrolls a table wider (or, with a max block size, taller) than its container */
const TABLE_WRAPPER__CLASS_NAME_CONFIG = {
  baseClass: 'ms-table-wrapper',
  classNameDefinitionByPropName: {
    // boolean
    // a rounded frame around the table, lines between rows only (its overflow clips the corners)
    tblIsFramed: {
      modifier: 'framed',
      options: [true, false],
    },
  },
} as const satisfies ClassNameFromPropConfig;

export {
  TABLE__CLASS_NAME_CONFIG,
  TABLE_CELL__CLASS_NAME_CONFIG,
  TABLE_WRAPPER__CLASS_NAME_CONFIG,
};
