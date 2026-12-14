import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DataTable, type DataTableColumn } from './DataTable';

interface Payment {
  id: string;
  status: string;
  email: string;
  amount: number;
}

const payments: Payment[] = [
  { id: 'p1', status: 'success', email: 'ken99@example.com', amount: 316 },
  { id: 'p2', status: 'success', email: 'abe45@example.com', amount: 242 },
  { id: 'p3', status: 'processing', email: 'monserrat44@example.com', amount: 837 },
  { id: 'p4', status: 'success', email: 'silas22@example.com', amount: 874 },
  { id: 'p5', status: 'failed', email: 'carmella@example.com', amount: 721 },
];

const columns: DataTableColumn<Payment>[] = [
  { id: 'status', header: 'Status' },
  { id: 'email', header: 'Email', sortable: true },
  { id: 'amount', header: 'Amount', numeric: true, sortable: true, cell: (p) => `$${p.amount.toFixed(2)}` },
];

const bodyRows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1);
const emails = () => bodyRows().map((row) => within(row).getAllByRole('cell')[1]?.textContent);

describe('DataTable', () => {
  it('renders a named table with a header row and one row per item', () => {
    render(<DataTable label="Payments" data={payments} columns={columns} />);
    const table = screen.getByRole('table', { name: 'Payments' });
    expect(within(table).getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['Status', 'Email', 'Amount']);
    expect(bodyRows()).toHaveLength(5);
    expect(screen.getByText('$316.00')).toBeInTheDocument();
  });

  it('filters rows by the filter column and announces the result count', async () => {
    const user = userEvent.setup();
    render(<DataTable label="Payments" data={payments} columns={columns} filterColumn="email" />);
    await user.type(screen.getByRole('searchbox', { name: 'Filter by email' }), 'ken');
    expect(bodyRows()).toHaveLength(1);
    expect(screen.getByRole('status')).toHaveTextContent('1 result');
    await user.clear(screen.getByRole('searchbox'));
    await user.type(screen.getByRole('searchbox'), 'nobody');
    expect(screen.getByText('No results.')).toBeInTheDocument();
  });

  it('sorts by a column, toggling ascending and descending, and exposes aria-sort', async () => {
    const user = userEvent.setup();
    render(<DataTable label="Payments" data={payments} columns={columns} />);
    await user.click(screen.getByRole('button', { name: 'Amount' }));
    expect(screen.getByRole('columnheader', { name: 'Amount' })).toHaveAttribute('aria-sort', 'ascending');
    expect(bodyRows().map((r) => within(r).getAllByRole('cell')[2]?.textContent)).toEqual([
      '$242.00',
      '$316.00',
      '$721.00',
      '$837.00',
      '$874.00',
    ]);
    await user.click(screen.getByRole('button', { name: 'Amount' }));
    expect(screen.getByRole('columnheader', { name: 'Amount' })).toHaveAttribute('aria-sort', 'descending');
    expect(bodyRows()[0]).toHaveTextContent('$874.00');
  });

  it('selects rows and all rows on the page, with a count in the footer', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <DataTable
        label="Payments"
        data={payments}
        columns={columns}
        selectable
        getRowLabel={(p) => p.email}
        onSelectedRowIdsChange={onChange}
      />,
    );
    expect(screen.getByText('0 of 5 row(s) selected.')).toBeInTheDocument();
    await user.click(screen.getByRole('checkbox', { name: 'Select abe45@example.com' }));
    expect(onChange).toHaveBeenLastCalledWith(['p2']);
    expect(screen.getByText('1 of 5 row(s) selected.')).toBeInTheDocument();
    const all = screen.getByRole('checkbox', { name: 'Select all rows on this page' }) as HTMLInputElement;
    expect(all.indeterminate).toBe(true);
    await user.click(all);
    expect(screen.getByText('5 of 5 row(s) selected.')).toBeInTheDocument();
    await user.click(all);
    expect(screen.getByText('0 of 5 row(s) selected.')).toBeInTheDocument();
  });

  it('pages through rows; Previous and Next stay focusable at the ends', async () => {
    const user = userEvent.setup();
    render(<DataTable label="Payments" data={payments} columns={columns} pageSize={2} />);
    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
    const prev = screen.getByRole('button', { name: 'Previous' });
    expect(prev).toHaveAttribute('aria-disabled', 'true');
    const next = screen.getByRole('button', { name: 'Next' });
    await user.click(next);
    await user.click(next);
    expect(screen.getByText('Page 3 of 3')).toBeInTheDocument();
    expect(emails()).toEqual(['carmella@example.com']);
    expect(next).toHaveAttribute('aria-disabled', 'true');
    await user.click(next);
    expect(screen.getByText('Page 3 of 3')).toBeInTheDocument();
    expect(next).toHaveFocus();
  });

  it('hides and shows columns from the Columns menu', async () => {
    const user = userEvent.setup();
    render(<DataTable label="Payments" data={payments} columns={columns} />);
    await user.click(screen.getByRole('button', { name: 'Columns' }));
    const status = screen.getByRole('menuitemcheckbox', { name: 'Status' });
    expect(status).toHaveAttribute('aria-checked', 'true');
    await user.click(status);
    expect(screen.queryByRole('columnheader', { name: 'Status' })).not.toBeInTheDocument();
    // The menu stays open so several columns can be toggled.
    expect(screen.getByRole('menuitemcheckbox', { name: 'Status' })).toHaveAttribute('aria-checked', 'false');
  });

  it('renders a row actions menu named after the row', async () => {
    const user = userEvent.setup();
    const onCopy = vi.fn();
    render(
      <DataTable
        label="Payments"
        data={payments}
        columns={columns}
        getRowLabel={(p) => p.email}
        rowActions={(p) => [{ id: 'copy', label: 'Copy payment ID', onSelect: () => onCopy(p.id) }]}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Actions for silas22@example.com' }));
    await user.click(screen.getByRole('menuitem', { name: 'Copy payment ID' }));
    expect(onCopy).toHaveBeenCalledWith('p4');
  });
});
