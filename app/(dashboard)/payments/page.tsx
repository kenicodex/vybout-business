'use client';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import type { ColumnDef } from '@tanstack/react-table';
import { CreditCard } from 'lucide-react';
import { DataTable } from '@/components/table';
import { EmptyState, ErrorBlock, LoadingBlock, PageHeader, Panel, StatCard, Field, inputClass } from '@/components/business';
import { Button } from '@/components/ui/Button';
import { useAsync } from '@/hooks/useAsync';
import { useBusiness } from '@/context/BusinessProvider';
import { businessService } from '@/services/businessService';
import { formatDateTime, formatKobo, nairaToKobo } from '@/lib/format';
import { ApiError } from '@/lib/apiClient';
import type { PaymentVerification, WalletTransaction } from '@/lib/api/types';

const columns: ColumnDef<WalletTransaction>[] = [
  { accessorKey: 'createdAt', header: 'Date', cell: ({ row }) => formatDateTime(row.original.createdAt) },
  { accessorKey: 'description', header: 'Description' },
  { accessorKey: 'direction', header: 'Direction', cell: ({ row }) => (row.original.direction === 'CREDIT' ? 'In' : 'Out') },
  {
    accessorKey: 'amountKobo',
    header: 'Amount',
    cell: ({ row }) => `${row.original.direction === 'CREDIT' ? '+' : '-'}${formatKobo(row.original.amountKobo)}`,
  },
];

export default function PaymentsPage() {
  const { business } = useBusiness();
  const id = business!.id;
  const wallet = useAsync(() => businessService.getWallet(id), [id]);
  const [verification, setVerification] = useState<{ state: 'idle' | 'checking' | 'done' | 'error'; data?: PaymentVerification; message?: string }>({ state: 'idle' });
  const [fundError, setFundError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ amountNaira: number }>({
    defaultValues: { amountNaira: undefined as unknown as number },
  });

  // Returning from the payment page: verify the reference the backend issued.
  useEffect(() => {
    const reference = new URLSearchParams(window.location.search).get('reference') ?? new URLSearchParams(window.location.search).get('trxref');
    if (!reference) return;
    setVerification({ state: 'checking' });
    businessService
      .verifyPayment(reference)
      .then((data) => {
        setVerification({ state: 'done', data });
        wallet.reload();
      })
      .catch((err: unknown) =>
        setVerification({ state: 'error', message: err instanceof ApiError ? err.message : 'Could not verify the payment.' }),
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fund = async (data: { amountNaira: number }) => {
    setFundError(null);
    try {
      const result = await businessService.fundWallet(id, nairaToKobo(Number(data.amountNaira)));
      // The payment provider takes over; the backend verifies the reference when we return.
      window.location.assign(result.authorizationUrl);
    } catch (err) {
      setFundError(err instanceof ApiError ? err.message : 'Could not start the payment.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Wallet" description="Fund your wallet with a card payment. Campaign budgets are paid from this balance." />

      {verification.state === 'checking' && <LoadingBlock />}
      {verification.state === 'done' && (
        <p className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          Payment {verification.data?.reference}: {verification.data?.status}.
        </p>
      )}
      {verification.state === 'error' && <ErrorBlock message={verification.message ?? 'Could not verify the payment.'} />}

      {wallet.loading && <LoadingBlock />}
      {wallet.error && <ErrorBlock message={wallet.error} onRetry={wallet.reload} />}
      {wallet.data && (
        <>
          <div className="grid gap-6 sm:grid-cols-2">
            <StatCard title="Wallet balance" value={formatKobo(wallet.data.balanceKobo)} icon={CreditCard} />
          </div>
          <Panel title="Fund wallet">
            <form className="flex flex-wrap items-end gap-3" onSubmit={handleSubmit(fund)} noValidate>
              <Field label="Amount (NGN)" error={errors.amountNaira?.message ?? fundError ?? undefined}>
                <input
                  type="number"
                  min={100}
                  step="any"
                  className={inputClass}
                  {...register('amountNaira', {
                    required: 'Enter an amount',
                    min: { value: 100, message: 'Minimum is NGN 100' },
                  })}
                />
              </Field>
              <Button type="submit" disabled={isSubmitting} loading={isSubmitting}>Continue to payment</Button>
            </form>
          </Panel>
          <Panel title="Transactions">
            {wallet.data.transactions.length === 0 ? (
              <EmptyState message="No wallet transactions yet." />
            ) : (
              <DataTable data={wallet.data.transactions} columns={columns} pageSize={10} />
            )}
          </Panel>
        </>
      )}
    </div>
  );
}
