import type { Meta, StoryObj } from '@storybook/react';
import { Badge } from '../Badge';
import { DataTable, type DataTableColumn, type DataTableProps } from './DataTable';

type Payment = { id: string; amount: number; status: 'pending' | 'processing' | 'success' | 'failed'; email: string };

const payments: Payment[] = [
  { id: 'm5gr84i9', amount: 316, status: 'success', email: 'ken99@example.com' },
  { id: '3u1reuv4', amount: 242, status: 'success', email: 'abe45@example.com' },
  { id: 'derv1ws0', amount: 837, status: 'processing', email: 'monserrat44@example.com' },
  { id: '5kma53ae', amount: 874, status: 'success', email: 'silas22@example.com' },
  { id: 'bhqecj4p', amount: 721, status: 'failed', email: 'carmella@example.com' },
  { id: 'p8a2kd01', amount: 129, status: 'pending', email: 'noor.h@example.com' },
  { id: 'q7ls02mx', amount: 560, status: 'success', email: 'li.wei@example.com' },
];

const tone = { pending: 'neutral', processing: 'accent', success: 'success', failed: 'danger' } as const;

const columns: DataTableColumn<Payment>[] = [
  { id: 'status', header: 'Status', cell: (p) => <Badge dot variant={tone[p.status]}>{p.status}</Badge> },
  { id: 'email', header: 'Email', sortable: true },
  { id: 'amount', header: 'Amount', numeric: true, sortable: true, cell: (p) => `$${p.amount.toFixed(2)}` },
];

const PaymentsTable = (props: DataTableProps<Payment>) => <DataTable<Payment> {...props} />;

const meta = {
  title: 'Components/DataTable',
  component: PaymentsTable,
  tags: ['autodocs'],
  args: {
    label: 'Payments',
    data: payments,
    columns,
    filterColumn: 'email',
    selectable: true,
    pageSize: 5,
    size: 'md',
    getRowLabel: (p) => p.email,
    rowActions: () => [
      { id: 'copy', label: 'Copy payment ID' },
      { type: 'separator', id: 'sep' },
      { id: 'customer', label: 'View customer' },
    ],
  },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md'] } },
} satisfies Meta<typeof PaymentsTable>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Small: Story = { args: { size: 'sm', defaultHiddenColumns: ['status'] } };
export const Empty: Story = { args: { data: [] } };
