import type { ExtractClassNameFromPropOptions } from '../../utils/index.mjs';
import {
  TABLE_CELL__CLASS_NAME_CONFIG,
  TABLE_WRAPPER__CLASS_NAME_CONFIG,
  TABLE__CLASS_NAME_CONFIG,
} from './table.constants.mjs';

type TableOption<
  K extends
    keyof (typeof TABLE__CLASS_NAME_CONFIG)['classNameDefinitionByPropName'],
> =
  | ExtractClassNameFromPropOptions<typeof TABLE__CLASS_NAME_CONFIG, K>
  | null
  | undefined;

interface TableStyleProps {
  // boolean
  tblIsStriped?: TableOption<'tblIsStriped'>;
  tblIsHoverable?: TableOption<'tblIsHoverable'>;
  /** A line between columns too; the outer lines come with the wrapper's frame (`tblIsFramed`) */
  tblIsBordered?: TableOption<'tblIsBordered'>;
  /** The header row stays at the top of the scrolling `ms-table-wrapper` */
  tblIsStickyHeader?: TableOption<'tblIsStickyHeader'>;
  // value-mapped
  tblSize?: TableOption<'tblSize'>;
  /**
   * Below this breakpoint (`sm` 576px · `md` 768px · `lg` 992px) every row is a block: its first
   * cell as a title, then a "label: value" line per cell
   */
  tblStackedBelow?: TableOption<'tblStackedBelow'>;
}

interface TableCellStyleProps {
  // value-mapped
  tblAlign?:
    | ExtractClassNameFromPropOptions<
        typeof TABLE_CELL__CLASS_NAME_CONFIG,
        'tblAlign'
      >
    | null
    | undefined;
}

interface TableWrapperStyleProps {
  // boolean
  /** A rounded frame around the table, with lines between rows only */
  tblIsFramed?:
    | ExtractClassNameFromPropOptions<
        typeof TABLE_WRAPPER__CLASS_NAME_CONFIG,
        'tblIsFramed'
      >
    | null
    | undefined;
}

/** `aria-sort` of a sortable column header */
type TableSortDirection = 'ascending' | 'descending';

export type {
  TableCellStyleProps,
  TableSortDirection,
  TableStyleProps,
  TableWrapperStyleProps,
};
