import { forwardRef, useEffect, useMemo, useState, type ForwardedRef, type HTMLAttributes, type ReactElement, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Button } from '../Button';
import { ButtonIcon } from '../ButtonIcon';
import { Checkbox } from '../Checkbox';
import { Icon } from '../Icon';
import { Input } from '../Input';
import { Menu, type MenuItem } from '../Menu';
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
  type TableCellAlign,
  type TableSize,
} from '../Table';
import './DataTable.css';

export type DataTableValue = string | number | boolean | Date | null | undefined;

export interface DataTableColumn<T> {
  /** Unique id. Also the default accessor: `row[id]`. */
  id: string;
  /** Plain-text header. Also names the column in the Columns menu and the filter field. */
  header: string;
  /** The value used to sort and filter (and shown when there is no `cell`). Defaults to `row[id]`. */
  accessor?: (row: T) => DataTableValue;
  /** Custom cell content. Defaults to the accessor value as text. */
  cell?: (row: T) => ReactNode;
  /** Header becomes a sort button (asc ↔ desc). */
  sortable?: boolean;
  /** Custom comparator for ascending order. Defaults to number, date or locale-aware text comparison. */
  sortFn?: (a: T, b: T) => number;
  /** Listed in the Columns menu so it can be hidden. Default true. */
  hideable?: boolean;
  /** Right-aligned tabular figures. */
  numeric?: boolean;
  align?: TableCellAlign;
}

export interface DataTableSorting {
  id: string;
  direction: 'asc' | 'desc';
}

export interface DataTableProps<T> extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  data: T[];
  columns: DataTableColumn<T>[];
  /** Accessible name of the table, e.g. "Payments". */
  label: string;
  /** Stable row id for selection. Defaults to `row.id`, else the row index. */
  getRowId?: (row: T, index: number) => string;
  /** Short text naming a row for its checkbox and action menu ("Select …", "Actions for …"). Defaults to the row id. */
  getRowLabel?: (row: T) => string;
  /** Id of the column the toolbar filter searches. Omit to hide the filter. */
  filterColumn?: string;
  /** Defaults to "Filter <header>…". */
  filterPlaceholder?: string;
  /** Adds a checkbox column and the "n of m row(s) selected." count. */
  selectable?: boolean;
  selectedRowIds?: string[];
  defaultSelectedRowIds?: string[];
  onSelectedRowIdsChange?: (ids: string[]) => void;
  sorting?: DataTableSorting | null;
  defaultSorting?: DataTableSorting | null;
  onSortingChange?: (sorting: DataTableSorting) => void;
  /** Rows per page. `0` shows every row with no pager. Default 10. */
  pageSize?: number;
  /** Column ids hidden at first (they can be shown from the Columns menu). */
  defaultHiddenColumns?: string[];
  /** Menu items for a trailing "…" actions column, per row. */
  rowActions?: (row: T) => MenuItem[];
  /** Extra toolbar content, placed before the Columns menu. */
  toolbar?: ReactNode;
  /** Shown when no rows match. Default "No results." */
  emptyMessage?: ReactNode;
  size?: TableSize;
}

function useControllable<V>(value: V | undefined, defaultValue: V, onChange?: (next: V) => void) {
  const [inner, setInner] = useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : inner;
  const set = (next: V) => {
    if (!controlled) setInner(next);
    onChange?.(next);
  };
  return [current, set] as const;
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

function compareValues(a: DataTableValue, b: DataTableValue) {
  if (a == null || a === '') return b == null || b === '' ? 0 : 1;
  if (b == null || b === '') return -1;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
  return collator.compare(String(a), String(b));
}

function toText(value: DataTableValue) {
  if (value == null) return '';
  if (value instanceof Date) return value.toLocaleDateString();
  return String(value);
}

function DataTableInner<T>(
  {
    data,
    columns,
    label,
    getRowId,
    getRowLabel,
    filterColumn,
    filterPlaceholder,
    selectable = false,
    selectedRowIds,
    defaultSelectedRowIds = [],
    onSelectedRowIdsChange,
    sorting: sortingProp,
    defaultSorting = null,
    onSortingChange,
    pageSize = 10,
    defaultHiddenColumns = [],
    rowActions,
    toolbar,
    emptyMessage = 'No results.',
    size = 'md',
    className,
    ...rest
  }: DataTableProps<T>,
  ref: ForwardedRef<HTMLDivElement>,
) {
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(0);
  const [hidden, setHidden] = useState<string[]>(defaultHiddenColumns);
  const [selected, setSelected] = useControllable(selectedRowIds, defaultSelectedRowIds, onSelectedRowIdsChange);
  const [sorting, setSorting] = useControllable<DataTableSorting | null>(
    sortingProp,
    defaultSorting,
    onSortingChange as ((next: DataTableSorting | null) => void) | undefined,
  );

  const rowId = (row: T, index: number) =>
    getRowId ? getRowId(row, index) : String((row as { id?: unknown }).id ?? index);
  const valueOf = (column: DataTableColumn<T>, row: T): DataTableValue =>
    column.accessor ? column.accessor(row) : ((row as Record<string, unknown>)[column.id] as DataTableValue);

  const rows = useMemo(() => data.map((row, index) => ({ row, id: rowId(row, index) })), [data, getRowId]); // eslint-disable-line react-hooks/exhaustive-deps

  const filterCol = columns.find((c) => c.id === filterColumn);
  const filtered = useMemo(() => {
    const needle = filter.trim().toLocaleLowerCase();
    if (!filterCol || !needle) return rows;
    return rows.filter(({ row }) => toText(valueOf(filterCol, row)).toLocaleLowerCase().includes(needle));
  }, [rows, filter, filterCol]); // eslint-disable-line react-hooks/exhaustive-deps

  const sorted = useMemo(() => {
    const column = sorting && columns.find((c) => c.id === sorting.id);
    if (!column || !sorting) return filtered;
    const sign = sorting.direction === 'asc' ? 1 : -1;
    const cmp = column.sortFn ?? ((a: T, b: T) => compareValues(valueOf(column, a), valueOf(column, b)));
    return [...filtered].sort((a, b) => sign * cmp(a.row, b.row));
  }, [filtered, sorting, columns]); // eslint-disable-line react-hooks/exhaustive-deps

  const paged = pageSize > 0;
  const pageCount = paged ? Math.max(1, Math.ceil(sorted.length / pageSize)) : 1;
  const currentPage = Math.min(page, pageCount - 1);
  const pageRows = paged ? sorted.slice(currentPage * pageSize, (currentPage + 1) * pageSize) : sorted;
  useEffect(() => {
    if (page !== currentPage) setPage(currentPage);
  }, [page, currentPage]);

  const visibleColumns = columns.filter((c) => !hidden.includes(c.id));
  const hideableColumns = columns.filter((c) => c.hideable !== false);
  const selectedSet = new Set(selected);
  const pageIds = pageRows.map((r) => r.id);
  const pageSelectedCount = pageIds.filter((id) => selectedSet.has(id)).length;
  const filteredSelectedCount = filtered.filter((r) => selectedSet.has(r.id)).length;

  const toggleRow = (id: string, on: boolean) =>
    setSelected(on ? [...selected.filter((s) => s !== id), id] : selected.filter((s) => s !== id));
  const togglePage = (on: boolean) =>
    setSelected(on ? [...new Set([...selected, ...pageIds])] : selected.filter((id) => !pageIds.includes(id)));

  const columnCount = visibleColumns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0);
  const showToolbar = Boolean(filterCol || toolbar || hideableColumns.length > 0);
  const resultText = filter.trim() ? `${filtered.length} ${filtered.length === 1 ? 'result' : 'results'}` : '';

  return (
    <div ref={ref} className={cx('ds-data-table', `ds-data-table--${size}`, className)} {...rest}>
      {showToolbar && (
        <div className="ds-data-table__toolbar">
          {filterCol && (
            <div className="ds-data-table__filter">
              <Input
                type="search"
                size="sm"
                label={`Filter by ${filterCol.header.toLocaleLowerCase()}`}
                hideLabel
                placeholder={filterPlaceholder ?? `Filter ${filterCol.header.toLocaleLowerCase()}…`}
                value={filter}
                onChange={(event) => {
                  setFilter(event.target.value);
                  setPage(0);
                }}
              />
            </div>
          )}
          <div className="ds-data-table__toolbar-end">
            {toolbar}
            {hideableColumns.length > 0 && (
              <Menu
                placement="bottom-end"
                aria-label="Toggle columns"
                trigger={
                  <Button variant="secondary" size="sm" trailingIcon={<Icon name="alt-arrow-down" />}>
                    Columns
                  </Button>
                }
                items={hideableColumns.map((column) => ({
                  id: column.id,
                  label: column.header,
                  checked: !hidden.includes(column.id),
                  disabled: !hidden.includes(column.id) && visibleColumns.length === 1,
                  onSelect: () =>
                    setHidden((h) => (h.includes(column.id) ? h.filter((id) => id !== column.id) : [...h, column.id])),
                }))}
              />
            )}
          </div>
        </div>
      )}

      <Table size={size} aria-label={label} columns={columnCount}>
        <TableHeader>
          <TableRow>
            {selectable && (
              <TableHead>
                <Checkbox
                  size={size}
                  hideLabel
                  label="Select all rows on this page"
                  checked={pageIds.length > 0 && pageSelectedCount === pageIds.length}
                  indeterminate={pageSelectedCount > 0 && pageSelectedCount < pageIds.length}
                  disabled={pageIds.length === 0}
                  onChange={(on) => togglePage(on)}
                />
              </TableHead>
            )}
            {visibleColumns.map((column) => (
              <TableHead
                key={column.id}
                numeric={column.numeric}
                align={column.align}
                sortable={column.sortable}
                sortDirection={sorting?.id === column.id ? sorting.direction : 'none'}
                onSort={(direction) => setSorting({ id: column.id, direction })}
              >
                {column.header}
              </TableHead>
            ))}
            {rowActions && (
              <TableHead className="ds-data-table__actions-head">
                <span className="ds-data-table__visually-hidden">Actions</span>
              </TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {pageRows.length === 0 ? (
            <TableEmpty>{emptyMessage}</TableEmpty>
          ) : (
            pageRows.map(({ row, id }) => {
              const name = getRowLabel ? getRowLabel(row) : id;
              const isSelected = selectedSet.has(id);
              return (
                <TableRow key={id} selected={isSelected}>
                  {selectable && (
                    <TableCell>
                      <Checkbox
                        size={size}
                        hideLabel
                        label={`Select ${name}`}
                        checked={isSelected}
                        onChange={(on) => toggleRow(id, on)}
                      />
                    </TableCell>
                  )}
                  {visibleColumns.map((column) => (
                    <TableCell key={column.id} numeric={column.numeric} align={column.align}>
                      {column.cell ? column.cell(row) : toText(valueOf(column, row))}
                    </TableCell>
                  ))}
                  {rowActions && (
                    <TableCell align="end" className="ds-data-table__actions-cell">
                      <Menu
                        placement="bottom-end"
                        strategy="fixed"
                        aria-label={`Actions for ${name}`}
                        items={rowActions(row)}
                        trigger={<ButtonIcon icon="menu-dots" label={`Actions for ${name}`} size={size === 'sm' ? 'xs' : 'sm'} variant="bare" />}
                      />
                    </TableCell>
                  )}
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>

      <div className="ds-data-table__footer">
        <p className="ds-data-table__count">
          {selectable ? `${filteredSelectedCount} of ${filtered.length} row(s) selected.` : `${filtered.length} row(s).`}
        </p>
        {paged && (
          <div className="ds-data-table__pager">
            <span className="ds-data-table__page" aria-live="polite">
              Page {currentPage + 1} of {pageCount}
            </span>
            <Button
              variant="secondary"
              size="sm"
              aria-disabled={currentPage === 0 || undefined}
              onClick={() => setPage(Math.max(0, currentPage - 1))}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              aria-disabled={currentPage >= pageCount - 1 || undefined}
              onClick={() => setPage(Math.min(pageCount - 1, currentPage + 1))}
            >
              Next
            </Button>
          </div>
        )}
      </div>
      <div className="ds-data-table__visually-hidden" role="status" aria-live="polite">
        {resultText}
      </div>
    </div>
  );
}

/**
 * Table with a filter field, column visibility menu, sortable headers, row selection, row action menus and
 * paging, composed from Table, Input, Menu, Checkbox and Button (the shadcn "Data Table" recipe, without a
 * table library). For fully custom layouts use the Table parts directly.
 */
export const DataTable = forwardRef(DataTableInner) as <T>(
  props: DataTableProps<T> & { ref?: ForwardedRef<HTMLDivElement> },
) => ReactElement;
