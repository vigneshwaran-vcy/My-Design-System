import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ForwardedRef,
  type HTMLAttributes,
  type ReactNode,
  type TableHTMLAttributes,
  type TdHTMLAttributes,
  type ThHTMLAttributes,
} from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../Icon';
import './Table.css';

export type TableSize = 'sm' | 'md';
export type TableSortDirection = 'asc' | 'desc' | 'none';
export type TableCellAlign = 'start' | 'center' | 'end';

interface TableContextValue {
  /** The `columns` prop, if given; otherwise TableEmpty counts the header cells. */
  columnCount: number | undefined;
  /** TableCaption registers its id so the scroll region can be named by it. */
  setCaptionId: (id: string | undefined) => void;
}
const TableContext = createContext<TableContextValue>({ columnCount: undefined, setCaptionId: () => {} });

/** Whether the enclosing row is selected, so its first cell can say so in text. */
const RowSelectedContext = createContext(false);

function assignRef<T>(ref: ForwardedRef<T>, node: T | null) {
  if (typeof ref === 'function') ref(node);
  else if (ref) ref.current = node;
}

export interface TableProps extends TableHTMLAttributes<HTMLTableElement> {
  size?: TableSize;
  /** Alternates row backgrounds. */
  striped?: boolean;
  /** Keeps the header visible while the container scrolls. */
  stickyHeader?: boolean;
  /**
   * Number of columns. Used by `TableEmpty` for its colSpan. Defaults to the number of `TableHead`s
   * if you pass it explicitly; otherwise `TableEmpty` falls back to a large colSpan.
   */
  columns?: number;
  /**
   * Props for the scroll container that wraps the `<table>`. While the table overflows, the container is a
   * focusable `role="region"` (so keyboard users can scroll it), named by the `TableCaption`, else by
   * `containerProps['aria-label']`, the table's `aria-label`, or "Table".
   */
  containerProps?: HTMLAttributes<HTMLDivElement>;
}

export const Table = forwardRef<HTMLTableElement, TableProps>(function Table(
  { size = 'md', striped = false, stickyHeader = false, columns, containerProps, className, children, ...rest },
  ref,
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLTableElement | null>(null);
  const [captionId, setCaptionId] = useState<string | undefined>();
  // Assume it scrolls until measured (and where it can't be measured), so it is never unreachable by keyboard.
  const [scrollable, setScrollable] = useState(true);
  const [headerHeight, setHeaderHeight] = useState<number | undefined>();

  useLayoutEffect(() => {
    const container = containerRef.current;
    const table = tableRef.current;
    if (!container || !table || typeof ResizeObserver === 'undefined') return undefined;
    const measure = () => {
      setScrollable(container.scrollWidth > container.clientWidth || container.scrollHeight > container.clientHeight);
      // 2.4.11: scrolled-to elements must not hide under the sticky header row.
      if (stickyHeader) setHeaderHeight(table.tHead?.getBoundingClientRect().height);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    observer.observe(table);
    return () => observer.disconnect();
  }, [stickyHeader]);

  const setTableRef = useCallback(
    (node: HTMLTableElement | null) => {
      tableRef.current = node;
      assignRef(ref, node);
    },
    [ref],
  );

  const regionLabel = containerProps?.['aria-label'] ?? rest['aria-label'] ?? 'Table';
  const regionProps: HTMLAttributes<HTMLDivElement> = scrollable
    ? {
        role: 'region',
        tabIndex: 0,
        'aria-labelledby': containerProps?.['aria-labelledby'] ?? captionId,
        'aria-label': (containerProps?.['aria-labelledby'] ?? captionId) ? undefined : regionLabel,
      }
    : {};
  const style =
    stickyHeader && headerHeight !== undefined
      ? ({ '--table-sticky-offset': `${headerHeight}px`, ...containerProps?.style } as CSSProperties)
      : containerProps?.style;

  return (
    <div
      ref={containerRef}
      {...regionProps}
      {...containerProps}
      style={style}
      className={cx(
        'ds-table-container',
        stickyHeader && 'ds-table-container--sticky',
        containerProps?.className,
      )}
    >
      <TableContext.Provider value={{ columnCount: columns, setCaptionId }}>
        <table
          ref={setTableRef}
          className={cx(
            'ds-table',
            `ds-table--${size}`,
            striped && 'ds-table--striped',
            stickyHeader && 'ds-table--sticky-header',
            className,
          )}
          {...rest}
        >
          {children}
        </table>
      </TableContext.Provider>
    </div>
  );
});

export type TableHeaderProps = HTMLAttributes<HTMLTableSectionElement>;
export const TableHeader = forwardRef<HTMLTableSectionElement, TableHeaderProps>(function TableHeader(
  { className, ...rest },
  ref,
) {
  return <thead ref={ref} className={cx('ds-table__header', className)} {...rest} />;
});

export type TableBodyProps = HTMLAttributes<HTMLTableSectionElement>;
export const TableBody = forwardRef<HTMLTableSectionElement, TableBodyProps>(function TableBody(
  { className, ...rest },
  ref,
) {
  return <tbody ref={ref} className={cx('ds-table__body', className)} {...rest} />;
});

export type TableFooterProps = HTMLAttributes<HTMLTableSectionElement>;
/** `<tfoot>` for totals: a faint fill and medium-weight text under a hairline. */
export const TableFooter = forwardRef<HTMLTableSectionElement, TableFooterProps>(function TableFooter(
  { className, ...rest },
  ref,
) {
  return <tfoot ref={ref} className={cx('ds-table__footer', className)} {...rest} />;
});

export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  /**
   * Marks the row as selected: a tinted background plus a visually hidden "Selected" in its first cell
   * (`aria-selected` is ignored on rows of a plain table, and colour alone is not enough).
   */
  selected?: boolean;
  /** Pointer cursor for clickable rows (every body row already gets a hover fill). The click target itself should still be inside. */
  interactive?: boolean;
}
export const TableRow = forwardRef<HTMLTableRowElement, TableRowProps>(function TableRow(
  { selected, interactive = false, className, ...rest },
  ref,
) {
  return (
    <RowSelectedContext.Provider value={Boolean(selected)}>
      <tr
        ref={ref}
        className={cx('ds-table__row', selected && 'ds-table__row--selected', interactive && 'ds-table__row--interactive', className)}
        {...rest}
      />
    </RowSelectedContext.Provider>
  );
});

export interface TableHeadProps extends Omit<ThHTMLAttributes<HTMLTableCellElement>, 'align'> {
  /** Text alignment; defaults to `end` when `numeric`. */
  align?: TableCellAlign;
  /** Renders the label as a sort button and exposes `aria-sort`. */
  sortable?: boolean;
  sortDirection?: TableSortDirection;
  /** Called with the next direction when the sort button is pressed. */
  onSort?: (direction: Exclude<TableSortDirection, 'none'>) => void;
  /** Right-aligns numbers. */
  numeric?: boolean;
}

/** True when the row is selected and this cell is the row's first, so it carries the "Selected" text. */
function useSelectedMarker() {
  const rowSelected = useContext(RowSelectedContext);
  const cellRef = useRef<HTMLTableCellElement | null>(null);
  const [first, setFirst] = useState(false);
  useLayoutEffect(() => {
    if (!rowSelected) return;
    const isFirst = cellRef.current?.cellIndex === 0;
    if (isFirst !== first) setFirst(isFirst);
  });
  return { cellRef, showSelected: rowSelected && first };
}

const selectedText = <span className="ds-table__selected-text"> Selected</span>;

const ARIA_SORT: Record<TableSortDirection, 'ascending' | 'descending' | 'none'> = {
  asc: 'ascending',
  desc: 'descending',
  none: 'none',
};

export const TableHead = forwardRef<HTMLTableCellElement, TableHeadProps>(function TableHead(
  { align, sortable = false, sortDirection = 'none', onSort, numeric = false, scope = 'col', className, children, ...rest },
  ref,
) {
  const resolvedAlign = align ?? (numeric ? 'end' : 'start');
  const next = sortDirection === 'asc' ? 'desc' : 'asc';
  const { cellRef, showSelected } = useSelectedMarker();
  return (
    <th
      ref={(node) => {
        cellRef.current = node;
        assignRef(ref, node);
      }}
      scope={scope}
      className={cx(
        'ds-table__head',
        `ds-table__cell--${resolvedAlign}`,
        numeric && 'ds-table__cell--numeric',
        sortable && 'ds-table__head--sortable',
        sortable && sortDirection !== 'none' && 'ds-table__head--sorted',
        className,
      )}
      aria-sort={sortable ? ARIA_SORT[sortDirection] : undefined}
      {...rest}
    >
      {sortable ? (
        <button type="button" className="ds-table__sort" onClick={() => onSort?.(next)}>
          <span className="ds-table__sort-label">{children}</span>
          <Icon
            name={sortDirection === 'asc' ? 'alt-arrow-up' : sortDirection === 'desc' ? 'alt-arrow-down' : 'sort-vertical'}
            className={cx('ds-table__sort-icon', `ds-table__sort-icon--${sortDirection}`)}
          />
        </button>
      ) : (
        children
      )}
      {showSelected && selectedText}
    </th>
  );
});

export interface TableCellProps extends Omit<TdHTMLAttributes<HTMLTableCellElement>, 'align'> {
  /** Text alignment; defaults to `end` when `numeric`. */
  align?: TableCellAlign;
  /** Tabular figures, right-aligned by default. */
  numeric?: boolean;
}
export const TableCell = forwardRef<HTMLTableCellElement, TableCellProps>(function TableCell(
  { align, numeric = false, className, children, ...rest },
  ref,
) {
  const resolvedAlign = align ?? (numeric ? 'end' : 'start');
  const { cellRef, showSelected } = useSelectedMarker();
  return (
    <td
      ref={(node) => {
        cellRef.current = node;
        assignRef(ref, node);
      }}
      className={cx('ds-table__cell', `ds-table__cell--${resolvedAlign}`, numeric && 'ds-table__cell--numeric', className)}
      {...rest}
    >
      {children}
      {showSelected && selectedText}
    </td>
  );
});

export type TableCaptionProps = HTMLAttributes<HTMLTableCaptionElement>;
export const TableCaption = forwardRef<HTMLTableCaptionElement, TableCaptionProps>(function TableCaption(
  { className, id, ...rest },
  ref,
) {
  const autoId = useId();
  const captionId = id ?? `ds-table-caption-${autoId}`;
  const { setCaptionId } = useContext(TableContext);
  useLayoutEffect(() => {
    setCaptionId(captionId);
    return () => setCaptionId(undefined);
  }, [captionId, setCaptionId]);
  return <caption ref={ref} id={captionId} className={cx('ds-table__caption', className)} {...rest} />;
});

export interface TableEmptyProps extends HTMLAttributes<HTMLTableRowElement> {
  /** Overrides the colSpan (defaults to the Table's `columns`, else the number of header columns). */
  colSpan?: number;
  children?: ReactNode;
}
export const TableEmpty = forwardRef<HTMLTableRowElement, TableEmptyProps>(function TableEmpty(
  { colSpan, className, children = 'No results', ...rest },
  ref,
) {
  const { columnCount } = useContext(TableContext);
  const rowRef = useRef<HTMLTableRowElement | null>(null);
  const [counted, setCounted] = useState(1);

  // No explicit count: span as many columns as the widest header (or other) row.
  useLayoutEffect(() => {
    if (colSpan !== undefined || columnCount !== undefined) return;
    const table = rowRef.current?.closest('table');
    if (!table) return;
    const rows = Array.from(table.tHead?.rows.length ? table.tHead.rows : table.rows).filter((row) => row !== rowRef.current);
    const widths = rows.map((row) => Array.from(row.cells).reduce((sum, cell) => sum + (cell.colSpan || 1), 0));
    const next = Math.max(1, ...widths);
    if (next !== counted) setCounted(next);
  });

  return (
    <tr
      ref={(node) => {
        rowRef.current = node;
        assignRef(ref, node);
      }}
      className={cx('ds-table__row', 'ds-table__empty', className)}
      {...rest}
    >
      <td className="ds-table__empty-cell" colSpan={colSpan ?? columnCount ?? counted}>
        {children}
      </td>
    </tr>
  );
});
