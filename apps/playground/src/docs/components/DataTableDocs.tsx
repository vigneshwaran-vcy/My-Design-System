import { Badge, Button, DataTable, Icon, type DataTableColumn } from '@my-ds/ui';
import { useState } from 'react';
import { Checklist, CodeBlock, DocSection, Example, PropsTable, SubSection } from '../DocBlocks';

type Payment = { id: string; amount: number; status: 'pending' | 'processing' | 'success' | 'failed'; email: string };

const payments: Payment[] = [
  { id: 'm5gr84i9', amount: 316, status: 'success', email: 'ken99@example.com' },
  { id: '3u1reuv4', amount: 242, status: 'success', email: 'abe45@example.com' },
  { id: 'derv1ws0', amount: 837, status: 'processing', email: 'monserrat44@example.com' },
  { id: '5kma53ae', amount: 874, status: 'success', email: 'silas22@example.com' },
  { id: 'bhqecj4p', amount: 721, status: 'failed', email: 'carmella@example.com' },
  { id: 'p8a2kd01', amount: 129, status: 'pending', email: 'noor.h@example.com' },
  { id: 'q7ls02mx', amount: 560, status: 'success', email: 'li.wei@example.com' },
  { id: 'r1nb88ze', amount: 98, status: 'failed', email: 'tomasz@example.com' },
  { id: 's0pk19qa', amount: 1240, status: 'processing', email: 'amara.o@example.com' },
  { id: 't3vv72lc', amount: 410, status: 'success', email: 'jonas.b@example.com' },
  { id: 'u9gx44ho', amount: 75, status: 'pending', email: 'priya.k@example.com' },
  { id: 'v2cd61rt', amount: 389, status: 'success', email: 'mateo.r@example.com' },
];

const statusBadge: Record<Payment['status'], 'neutral' | 'accent' | 'success' | 'danger'> = {
  pending: 'neutral',
  processing: 'accent',
  success: 'success',
  failed: 'danger',
};

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

const columns: DataTableColumn<Payment>[] = [
  {
    id: 'status',
    header: 'Status',
    cell: (p) => (
      <Badge dot variant={statusBadge[p.status]}>
        {p.status[0]?.toUpperCase() + p.status.slice(1)}
      </Badge>
    ),
  },
  { id: 'email', header: 'Email', sortable: true },
  { id: 'amount', header: 'Amount', numeric: true, sortable: true, cell: (p) => currency.format(p.amount) },
];

const code = `const columns: DataTableColumn<Payment>[] = [
  { id: 'status', header: 'Status', cell: (p) => <Badge dot variant="success">{p.status}</Badge> },
  { id: 'email', header: 'Email', sortable: true },
  { id: 'amount', header: 'Amount', numeric: true, sortable: true, cell: (p) => currency.format(p.amount) },
];

<DataTable
  label="Payments"
  data={payments}
  columns={columns}
  filterColumn="email"
  selectable
  pageSize={5}
  getRowLabel={(p) => p.email}
  rowActions={(p) => [
    { type: 'label', id: 'actions', label: 'Actions' },
    { id: 'copy', label: 'Copy payment ID', onSelect: () => navigator.clipboard.writeText(p.id) },
    { type: 'separator', id: 'sep' },
    { id: 'customer', label: 'View customer' },
    { id: 'details', label: 'View payment details' },
  ]}
/>`;

export function DataTableDocs() {
  const [selected, setSelected] = useState<string[]>([]);
  const [copied, setCopied] = useState<string | null>(null);

  return (
    <DocSection
      id="data-table"
      title="Data table"
      description="The shadcn Data Table recipe as one component: a filter field, a Columns menu, sortable headers, row selection with a running count, per-row action menus and Previous / Next paging. Built from Table, Input, Menu, Checkbox and Button, with no table library."
    >
      <CodeBlock label="DataTable import" code={`import { DataTable, type DataTableColumn } from '@my-ds/ui';`} />

      <SubSection title="Examples">
        <Example title="Payments" code={code}>
          <div style={{ width: '100%' }}>
            <DataTable
              label="Payments"
              data={payments}
              columns={columns}
              filterColumn="email"
              selectable
              selectedRowIds={selected}
              onSelectedRowIdsChange={setSelected}
              pageSize={5}
              getRowLabel={(p) => p.email}
              rowActions={(p) => [
                { type: 'label', id: 'actions', label: 'Actions' },
                { id: 'copy', label: 'Copy payment ID', icon: <Icon name="copy" />, onSelect: () => setCopied(p.id) },
                { type: 'separator', id: 'sep' },
                { id: 'customer', label: 'View customer', icon: <Icon name="user" /> },
                { id: 'details', label: 'View payment details', icon: <Icon name="document-text" /> },
              ]}
            />
            {copied && (
              <p style={{ margin: 'var(--ds-space-2) 0 0', color: 'var(--ds-color-text-muted)', fontSize: 'var(--ds-font-size-xs)' }}>
                Copied payment ID {copied}
              </p>
            )}
          </div>
        </Example>

        <Example
          title="Small, hidden column and toolbar action"
          code={`<DataTable size="sm" defaultHiddenColumns={['status']} toolbar={<Button size="sm">Export</Button>} … />`}
        >
          <div style={{ width: '100%' }}>
            <DataTable
              label="Payments, compact"
              size="sm"
              data={payments}
              columns={columns}
              filterColumn="email"
              defaultHiddenColumns={['status']}
              defaultSorting={{ id: 'amount', direction: 'desc' }}
              pageSize={4}
              toolbar={
                <Button variant="secondary" size="sm" leadingIcon={<Icon name="download" />}>
                  Export
                </Button>
              }
            />
          </div>
        </Example>
      </SubSection>

      <SubSection title="Props">
        <PropsTable
          caption="DataTable props (plus native <div> attributes)"
          rows={[
            { name: 'data', type: 'T[]', description: 'Rows.' },
            { name: 'columns', type: 'DataTableColumn<T>[]', description: 'id, header, accessor, cell, sortable, sortFn, hideable, numeric, align.' },
            { name: 'label', type: 'string', description: 'Accessible name of the table.' },
            { name: 'filterColumn', type: 'string', description: 'Column id the toolbar filter searches; omit to hide the filter.' },
            { name: 'selectable', type: 'boolean', default: 'false', description: 'Checkbox column, select-all for the page, and the "n of m row(s) selected." count.' },
            { name: 'selectedRowIds / defaultSelectedRowIds', type: 'string[]', description: 'Controlled or initial selection (with onSelectedRowIdsChange).' },
            { name: 'sorting / defaultSorting', type: "{ id, direction: 'asc' | 'desc' }", description: 'Controlled or initial sort (with onSortingChange).' },
            { name: 'pageSize', type: 'number', default: '10', description: 'Rows per page; 0 shows every row and no pager.' },
            { name: 'defaultHiddenColumns', type: 'string[]', description: 'Columns hidden at first; the Columns menu can show them.' },
            { name: 'rowActions', type: '(row) => MenuItem[]', description: 'Adds a trailing "…" menu per row.' },
            { name: 'getRowId / getRowLabel', type: '(row) => string', description: 'Selection key, and the name used in "Select …" and "Actions for …".' },
            { name: 'toolbar', type: 'ReactNode', description: 'Extra controls before the Columns menu.' },
            { name: 'emptyMessage', type: 'ReactNode', default: "'No results.'", description: 'Shown when nothing matches.' },
            { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Table density and toolbar control size.' },
          ]}
        />
      </SubSection>

      <SubSection title="Accessibility">
        <Checklist
          items={[
            'A real <table> named by label; sortable headers are buttons with aria-sort on the column header.',
            'Every checkbox has a name ("Select all rows on this page", "Select <row>"); select-all shows the mixed state when some rows are selected.',
            'The filter has a hidden label, and a polite status region says how many rows match.',
            'Column toggles are menuitemcheckbox items with aria-checked; the menu stays open while you toggle. The last visible column cannot be hidden.',
            'Previous / Next use aria-disabled at the ends, so focus stays on them; the page number is announced politely.',
            'Row action buttons are named "Actions for <row>".',
          ]}
        />
      </SubSection>
    </DocSection>
  );
}
