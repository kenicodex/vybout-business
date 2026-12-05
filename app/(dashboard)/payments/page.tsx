'use client';
import { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/table';
import { EmptyState, ErrorBlock, LoadingBlock, PageHeader, Panel, StatCard } from '@/components/business';
import { CreditCard, Megaphone, Briefcase, Ticket } from 'lucide-react';
import { useAsync } from '@/hooks/useAsync';
import { formatDate, formatNaira } from '@/lib/format';
import { businessService } from '@/services/businessService';
import type { Payment, PaymentType } from '@/types/business';

const typeLabel: Record<PaymentType, string> = {
  promotion: 'Promotion',
  job_commission: 'Creator job commission',
  ticket_fee: 'Ticket fee',
};

const columns: ColumnDef<Payment>[] = [
  { accessorKey: 'createdAt', header: 'Date', cell: ({ row }) => formatDate(row.original.createdAt) },
  { accessorKey: 'type', header: 'Type', cell: ({ row }) => typeLabel[row.original.type] },
  { accessorKey: 'description', header: 'Description' },
  { accessorKey: 'amount', header: 'Amount', cell: ({ row }) => formatNaira(row.original.amount) },
];

export default function PaymentsPage() {
  const payments = useAsync(() => businessService.listPayments(), []);
  const sumOf = (type: PaymentType) =>
    payments.data?.filter((p) => p.type === type).reduce((sum, p) => sum + p.amount, 0) ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments"
        description="Charges for promotions, creator job commissions and ticket fees. Payouts and card payments are not yet connected."
      />
      {payments.loading && <LoadingBlock />}
      {payments.error && <ErrorBlock message={payments.error} onRetry={payments.reload} />}
      {payments.data && (
        <>
          <div className="grid gap-6 sm:grid-cols-3">
            <StatCard title="Promotions" value={formatNaira(sumOf('promotion'))} icon={Megaphone} />
            <StatCard title="Creator commissions" value={formatNaira(sumOf('job_commission'))} icon={Briefcase} />
            <StatCard title="Ticket fees" value={formatNaira(sumOf('ticket_fee'))} icon={Ticket} />
          </div>
          {payments.data.length === 0 ? (
            <EmptyState message="No payments yet." />
          ) : (
            <Panel title="History" action={<CreditCard size={18} className="text-gray-400" />}>
              <DataTable data={payments.data} columns={columns} pageSize={10} />
            </Panel>
          )}
        </>
      )}
    </div>
  );
}
