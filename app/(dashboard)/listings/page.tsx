'use client';
import Link from 'next/link';
import { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/table';
import { ErrorBlock, LoadingBlock, PageHeader, Panel, EmptyState } from '@/components/business';
import { Status } from '@/components/ui/Status';
import { useAsync } from '@/hooks/useAsync';
import { formatDate } from '@/lib/format';
import { listingStatusView, statusLabel } from '@/lib/status';
import { businessService } from '@/services/businessService';
import type { Listing } from '@/types/business';

const columns: ColumnDef<Listing>[] = [
  {
    accessorKey: 'name',
    header: 'Place',
    cell: ({ row }) => (
      <Link href={`/listings/${row.original.id}`} className="font-medium text-blue-700 hover:underline">
        {row.original.name}
      </Link>
    ),
  },
  { accessorKey: 'category', header: 'Category' },
  { accessorKey: 'address', header: 'Address' },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => (
      <Status variant={listingStatusView[row.original.status]} label={statusLabel(row.original.status)} />
    ),
  },
  {
    accessorKey: 'promotedUntil',
    header: 'Promoted until',
    cell: ({ row }) => (row.original.promotedUntil ? formatDate(row.original.promotedUntil) : '—'),
  },
  { accessorKey: 'createdAt', header: 'Added', cell: ({ row }) => formatDate(row.original.createdAt) },
];

export default function ListingsPage() {
  const listings = useAsync(() => businessService.listListings(), []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Listings"
        description="Places people can find on Vybout. New listings are reviewed before they go live."
        action={{ label: 'Add a place', href: '/listings/new' }}
      />
      {listings.loading && <LoadingBlock />}
      {listings.error && <ErrorBlock message={listings.error} onRetry={listings.reload} />}
      {listings.data &&
        (listings.data.length === 0 ? (
          <EmptyState message="You haven't added any places yet." action={{ label: 'Add a place', href: '/listings/new' }} />
        ) : (
          <Panel>
            <DataTable data={listings.data} columns={columns} pageSize={10} />
          </Panel>
        ))}
    </div>
  );
}
