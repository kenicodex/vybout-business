'use client';
import Link from 'next/link';
import { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/table';
import { EmptyState, ErrorBlock, LoadingBlock, PageHeader, Panel, StatCard } from '@/components/business';
import { Status } from '@/components/ui/Status';
import { Eye, Megaphone } from 'lucide-react';
import { useAsync } from '@/hooks/useAsync';
import { formatCount, formatDate, formatNaira } from '@/lib/format';
import { promotionStatusView, statusLabel } from '@/lib/status';
import { businessService } from '@/services/businessService';
import type { Promotion } from '@/types/business';

const columns: ColumnDef<Promotion>[] = [
  {
    accessorKey: 'listingName',
    header: 'Place',
    cell: ({ row }) => (
      <Link href={`/listings/${row.original.listingId}`} className="font-medium text-blue-700 hover:underline">
        {row.original.listingName}
      </Link>
    ),
  },
  { accessorKey: 'days', header: 'Days' },
  { accessorKey: 'amount', header: 'Paid', cell: ({ row }) => formatNaira(row.original.amount) },
  {
    accessorKey: 'startsAt',
    header: 'Runs',
    cell: ({ row }) => `${formatDate(row.original.startsAt)} – ${formatDate(row.original.endsAt)}`,
  },
  { accessorKey: 'impressions', header: 'Impressions', cell: ({ row }) => formatCount(row.original.impressions) },
  { accessorKey: 'profileViews', header: 'Profile views', cell: ({ row }) => formatCount(row.original.profileViews) },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => (
      <Status variant={promotionStatusView[row.original.status]} label={statusLabel(row.original.status)} />
    ),
  },
];

export default function PromotionsPage() {
  const promotions = useAsync(() => businessService.listPromotions(), []);
  const active = promotions.data?.filter((p) => p.status === 'active').length ?? 0;
  const spend = promotions.data?.reduce((sum, p) => sum + p.amount, 0) ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Promotions"
        description="Promoted places appear first in Nearby and Trending. Start a promotion from a place's page."
        action={{ label: 'Choose a place', href: '/listings' }}
      />
      {promotions.loading && <LoadingBlock />}
      {promotions.error && <ErrorBlock message={promotions.error} onRetry={promotions.reload} />}
      {promotions.data && (
        <>
          <div className="grid gap-6 sm:grid-cols-3">
            <StatCard title="Active promotions" value={formatCount(active)} icon={Megaphone} />
            <StatCard title="Total spend" value={formatNaira(spend)} icon={Megaphone} />
            <StatCard
              title="Profile views from promotions"
              value={formatCount(promotions.data.reduce((sum, p) => sum + p.profileViews, 0))}
              icon={Eye}
            />
          </div>
          {promotions.data.length === 0 ? (
            <EmptyState message="No promotions yet." action={{ label: 'Choose a place', href: '/listings' }} />
          ) : (
            <Panel>
              <DataTable data={promotions.data} columns={columns} pageSize={10} />
            </Panel>
          )}
        </>
      )}
    </div>
  );
}
