'use client';
import Link from 'next/link';
import { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/table';
import { EmptyState, ErrorBlock, LoadingBlock, PageHeader, Panel } from '@/components/business';
import { Status } from '@/components/ui/Status';
import { useAsync } from '@/hooks/useAsync';
import { formatCount, formatDateTime } from '@/lib/format';
import { eventStatusView, statusLabel } from '@/lib/status';
import { businessService } from '@/services/businessService';
import type { BusinessEvent } from '@/types/business';

const columns: ColumnDef<BusinessEvent>[] = [
  {
    accessorKey: 'title',
    header: 'Event',
    cell: ({ row }) => (
      <Link href={`/events/${row.original.id}`} className="font-medium text-blue-700 hover:underline">
        {row.original.title}
      </Link>
    ),
  },
  { accessorKey: 'type', header: 'Type' },
  { accessorKey: 'venueName', header: 'Venue' },
  { accessorKey: 'startsAt', header: 'Starts', cell: ({ row }) => formatDateTime(row.original.startsAt) },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => (
      <Status variant={eventStatusView[row.original.status]} label={statusLabel(row.original.status)} />
    ),
  },
  { accessorKey: 'views', header: 'Views', cell: ({ row }) => formatCount(row.original.views) },
];

export default function EventsPage() {
  const events = useAsync(() => businessService.listEvents(), []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Events"
        description="Parties, concerts and experiences happening at your places."
        action={{ label: 'Create event', href: '/events/create' }}
      />
      {events.loading && <LoadingBlock />}
      {events.error && <ErrorBlock message={events.error} onRetry={events.reload} />}
      {events.data &&
        (events.data.length === 0 ? (
          <EmptyState message="No events yet." action={{ label: 'Create event', href: '/events/create' }} />
        ) : (
          <Panel>
            <DataTable data={events.data} columns={columns} pageSize={10} />
          </Panel>
        ))}
    </div>
  );
}
