import type {
  TableCellStyleProps,
  TableSortDirection,
  TableStyleProps,
  TableWrapperStyleProps,
} from '@mainset/ui-core';
import {
  TABLE_CELL__CLASS_NAME_CONFIG,
  TABLE_WRAPPER__CLASS_NAME_CONFIG,
  TABLE__CLASS_NAME_CONFIG,
  cnx,
  composeClassNames,
  extractClassNamesFromProps,
} from '@mainset/ui-core';
import React from 'react';

import { Checkbox } from '../Choice/index.mjs';
import { splitStyleProps } from '../utils/index.mjs';

const { baseClass: TABLE } = TABLE__CLASS_NAME_CONFIG;

type TableProps = React.ComponentPropsWithRef<'table'> &
  TableStyleProps &
  TableWrapperStyleProps & {
    /**
     * Props of the wrapper that scrolls a wide table, e.g. a `style={{ maxBlockSize }}` for
     * `tblIsStickyHeader`, or `tabIndex={0}` + `role="region"` + `aria-label` so keyboard users
     * can scroll it
     */
    tblWrapperProps?: React.ComponentPropsWithRef<'div'> | undefined;
  };

/**
 * A data table in a wrapper that scrolls it when it's wider than its container. Compose it from
 * native parts: `Table.Caption`, `Table.Head` / `Body` / `Foot`, `Table.Row`,
 * `Table.HeaderCell` / `Table.Cell`, and `Table.SortableHeaderCell` for a sortable column (the
 * sort state is yours). With `tblStackedBelow` it's a list of labelled values on a phone: give
 * each `Table.Cell` its column's name as `tblLabel`.
 *
 * @example
 * <Table tblIsFramed tblIsHoverable>
 *   <Table.Head>
 *     <Table.Row>
 *       <Table.SortableHeaderCell tblSortDirection="ascending" tblOnSort={sortByName}>
 *         Name
 *       </Table.SortableHeaderCell>
 *       <Table.HeaderCell tblAlign="end">Amount</Table.HeaderCell>
 *     </Table.Row>
 *   </Table.Head>
 *   <Table.Body>…</Table.Body>
 * </Table>
 */
// NOTE: every part says its native role again: a stacked table changes `display`, and with it
// browsers take the table's semantics away
function Table({
  tblIsFramed,
  tblWrapperProps,
  className,
  children,
  ...props
}: TableProps) {
  const [classNames, tableProps, style] = splitStyleProps(
    [TABLE__CLASS_NAME_CONFIG],
    props,
  );

  return (
    <div
      {...tblWrapperProps}
      className={cnx(
        tblWrapperProps?.className,
        composeClassNames([TABLE_WRAPPER__CLASS_NAME_CONFIG], { tblIsFramed }),
      )}
    >
      <table
        role="table"
        className={cnx(className, classNames)}
        style={style}
        {...tableProps}
      >
        {children}
      </table>
    </div>
  );
}

type TableCaptionProps = React.ComponentPropsWithRef<'caption'>;
type TableSectionProps = React.ComponentPropsWithRef<'tbody'>;

const TableCaption = (props: TableCaptionProps) => <caption {...props} />;
const TableHead = (props: TableSectionProps) => (
  <thead role="rowgroup" {...props} />
);
const TableBody = (props: TableSectionProps) => (
  <tbody role="rowgroup" {...props} />
);
const TableFoot = (props: TableSectionProps) => (
  <tfoot role="rowgroup" {...props} />
);

type TableRowProps = React.ComponentPropsWithRef<'tr'> & {
  /** Highlights it in the current tone (`aria-selected`) */
  tblIsSelected?: boolean | undefined;
};

function TableRow({ tblIsSelected, ...props }: TableRowProps) {
  return (
    <tr role="row" aria-selected={tblIsSelected || undefined} {...props} />
  );
}

function cellClassNames(
  props: TableCellStyleProps & { className?: string | undefined },
) {
  const { className, ...rest } = props;
  const [classNames, cellProps] = extractClassNamesFromProps(
    [TABLE_CELL__CLASS_NAME_CONFIG],
    rest,
  );

  return [cnx(className, classNames), cellProps] as const;
}

type TableHeaderCellProps = React.ComponentPropsWithRef<'th'> &
  TableCellStyleProps;

/** A header cell; `scope` is `col` unless given (`scope="row"` for a row header) */
function TableHeaderCell({ scope = 'col', ...props }: TableHeaderCellProps) {
  const [className, cellProps] = cellClassNames(props);

  return (
    <th
      role={scope.startsWith('row') ? 'rowheader' : 'columnheader'}
      scope={scope}
      className={className}
      {...cellProps}
    />
  );
}

type TableCellProps = React.ComponentPropsWithRef<'td'> &
  TableCellStyleProps & {
    /**
     * Its column's name, shown before the value while the table is stacked (`tblStackedBelow`).
     * None for the cell with the row's actions: it goes to the end of the row's title
     */
    tblLabel?: string | undefined;
  };

function TableCell({ tblLabel, children, ...props }: TableCellProps) {
  const [className, cellProps] = cellClassNames(props);
  // NOTE: without a value the cell stays `:empty`, so no label stands alone
  const hasValue =
    children !== undefined &&
    children !== null &&
    children !== false &&
    children !== '';

  return (
    <td role="cell" className={className} data-label={tblLabel} {...cellProps}>
      {tblLabel !== undefined && hasValue ? (
        <div className={`${TABLE}__value`}>{children}</div>
      ) : (
        children
      )}
    </td>
  );
}

type TableSortableHeaderCellProps = Omit<TableHeaderCellProps, 'aria-sort'> & {
  /** The current sort of this column; `null` / unset when the table is sorted by another one */
  tblSortDirection?: TableSortDirection | null | undefined;
  /** The header button was pressed: sort by this column, or flip its direction */
  tblOnSort?: React.MouseEventHandler<HTMLButtonElement> | undefined;
};

/**
 * A column header that sorts the table: its label is a button (`tblOnSort`), and `aria-sort`
 * tells assistive tech the current direction. Only the sorted column has one.
 */
function TableSortableHeaderCell({
  tblSortDirection,
  tblOnSort,
  children,
  ...props
}: TableSortableHeaderCellProps) {
  return (
    <TableHeaderCell aria-sort={tblSortDirection || undefined} {...props}>
      <button type="button" className={`${TABLE}__sort`} onClick={tblOnSort}>
        {children}
        <span className={`${TABLE}__sort-icon`} aria-hidden="true" />
      </button>
    </TableHeaderCell>
  );
}

type TableSelectionProps = {
  tblIsChecked?: boolean | undefined;
  /** `isShiftKey`: it was toggled with Shift held, which selects a range */
  tblOnCheckedChange?:
    ((isChecked: boolean, isShiftKey: boolean) => void) | undefined;
};

function TableSelectionCheckbox({
  tblIsChecked = false,
  tblIsIndeterminate,
  tblOnCheckedChange,
  tblLabel,
}: TableSelectionProps & {
  tblIsIndeterminate?: boolean | undefined;
  tblLabel: string;
}) {
  return (
    // NOTE: a label: the room around the checkbox toggles it too. `data-label` is shown beside
    // the header's one while the table is stacked
    <label className={`${TABLE}__selection-target`} data-label={tblLabel}>
      <Checkbox
        aria-label={tblLabel}
        checked={tblIsChecked}
        chkIsIndeterminate={tblIsIndeterminate}
        onChange={({ target, nativeEvent }) =>
          tblOnCheckedChange?.(
            target.checked,
            // NOTE: a checkbox changes on its `click`, which knows the keys held
            (nativeEvent as MouseEvent).shiftKey,
          )
        }
      />
    </label>
  );
}

type TableSelectionHeaderCellProps = Omit<
  TableHeaderCellProps,
  'children' | 'tblAlign'
> &
  TableSelectionProps & {
    /** Some rows are selected, not all */
    tblIsIndeterminate?: boolean | undefined;
    /** The checkbox's name, and its text while the table is stacked @default 'Select all' */
    tblLabel?: string | undefined;
  };

/** The first header cell of a table with selectable rows: a checkbox for all of them */
function TableSelectionHeaderCell({
  tblIsChecked,
  tblIsIndeterminate,
  tblOnCheckedChange,
  tblLabel = 'Select all',
  className,
  ...props
}: TableSelectionHeaderCellProps) {
  return (
    <TableHeaderCell
      className={cnx(className, `${TABLE}__selection`)}
      {...props}
    >
      <TableSelectionCheckbox
        tblIsChecked={tblIsChecked}
        tblIsIndeterminate={tblIsIndeterminate}
        tblOnCheckedChange={tblOnCheckedChange}
        tblLabel={tblLabel}
      />
    </TableHeaderCell>
  );
}

type TableSelectionCellProps = Omit<
  TableCellProps,
  'children' | 'tblAlign' | 'tblLabel'
> &
  TableSelectionProps & {
    /** The checkbox's name, with the row's in it: "Select INV-0412" */
    tblLabel: string;
  };

/** The first cell of a selectable row: its checkbox. The row itself takes `tblIsSelected` */
function TableSelectionCell({
  tblIsChecked,
  tblOnCheckedChange,
  tblLabel,
  className,
  ...props
}: TableSelectionCellProps) {
  return (
    <TableCell className={cnx(className, `${TABLE}__selection`)} {...props}>
      <TableSelectionCheckbox
        tblIsChecked={tblIsChecked}
        tblOnCheckedChange={tblOnCheckedChange}
        tblLabel={tblLabel}
      />
    </TableCell>
  );
}

Table.Caption = TableCaption;
Table.Head = TableHead;
Table.Body = TableBody;
Table.Foot = TableFoot;
Table.Row = TableRow;
Table.HeaderCell = TableHeaderCell;
Table.Cell = TableCell;
Table.SortableHeaderCell = TableSortableHeaderCell;
Table.SelectionHeaderCell = TableSelectionHeaderCell;
Table.SelectionCell = TableSelectionCell;

export { Table };
export type {
  TableCaptionProps,
  TableCellProps,
  TableHeaderCellProps,
  TableProps,
  TableRowProps,
  TableSectionProps,
  TableSelectionCellProps,
  TableSelectionHeaderCellProps,
  TableSortableHeaderCellProps,
};
