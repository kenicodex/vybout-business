'use client';
import Link from 'next/link';
import type { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/table';
import { EmptyState, ErrorBlock, LoadingBlock, PageHeader } from '@/components/business';
import { Status } from '@/components/ui/Status';
import { useAsync } from '@/hooks/useAsync';
import { useBusiness } from '@/context/BusinessProvider';
import { businessService } from '@/services/businessService';
import { locationStatusView, statusLabel } from '@/lib/status';
import type { Location } from '@/lib/api/types';

const columns: ColumnDef<Location>[] = [
  { accessorKey: 'name', header: 'Name', cell: ({ row }) => <Link className="font-medium hover:underline" href={`/listings/${row.original.id}`}>{row.original.name}</Link> },
  { accessorKey: 'category', header: 'Category' },
  { accessorKey: 'address', header: 'Address' },
  {
    id: 'rating',
    header: 'Rating',
    cell: ({ row }) => {
      const { reviewCount, ratingSum } = row.original;
      return reviewCount ? `${(ratingSum / reviewCount).toFixed(1)} (${reviewCount})` : '—';
    },
  },
  { accessorKey: 'status', header: 'Status', cell: ({ row }) => <Status variant={locationStatusView[row.original.status]} label={statusLabel(row.original.status)} /> },
];

export default function ListingsPage() {
  const { business } = useBusiness();
  const id = business!.id;
  const locations = useAsync(() => businessService.listLocations(id), [id]);

  return (
    <div className="space-y-6">
      <PageHeader title="Locations" description="Places where your business operates." action={{ label: 'Add location', href: '/listings/new' }} />
      {locations.loading && <LoadingBlock />}
      {locations.error && <ErrorBlock message={locations.error} onRetry={locations.reload} />}
      {locations.data && (locations.data.length === 0 ? (
        <EmptyState message="No locations yet. Add your first location to start hosting events." action={{ label: 'Add location', href: '/listings/new' }} />
      ) : (
        <DataTable data={locations.data} columns={columns} pageSize={10} />
      ))}
    </div>
  );
}
