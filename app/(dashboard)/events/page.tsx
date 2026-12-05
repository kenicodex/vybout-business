'use client';
import Link from 'next/link';
import type { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/table';
import { EmptyState, ErrorBlock, LoadingBlock, PageHeader } from '@/components/business';
import { Status } from '@/components/ui/Status';
import { useAsync } from '@/hooks/useAsync';
import { useBusiness } from '@/context/BusinessProvider';
import { businessService } from '@/services/businessService';
import { eventStatusView, statusLabel } from '@/lib/status';
import { formatCount, formatDateTime } from '@/lib/format';
import type { BusinessEvent } from '@/lib/api/types';

const columns: ColumnDef<BusinessEvent>[] = [
  { accessorKey: 'title', header: 'Title', cell: ({ row }) => <Link className="font-medium hover:underline" href={`/events/${row.original.id}`}>{row.original.title}</Link> },
  { accessorKey: 'type', header: 'Type' },
  { accessorKey: 'dateTime', header: 'Starts', cell: ({ row }) => formatDateTime(row.original.dateTime) },
  {
    id: 'tickets',
    header: 'Tickets sold',
    cell: ({ row }) => formatCount(row.original.ticketTypes.reduce((sum, t) => sum + t.sold, 0)),
  },
  { accessorKey: 'status', header: 'Status', cell: ({ row }) => <Status variant={eventStatusView[row.original.status]} label={statusLabel(row.original.status)} /> },
];

export default function EventsPage() {
  const { business } = useBusiness();
  const id = business!.id;
  const events = useAsync(() => businessService.listEvents(id), [id]);

  return (
    <div className="space-y-6">
      <PageHeader title="Events" description="Events hosted at your locations. New events start as drafts." action={{ label: 'Create event', href: '/events/create' }} />
      {events.loading && <LoadingBlock />}
      {events.error && <ErrorBlock message={events.error} onRetry={events.reload} />}
      {events.data && (events.data.length === 0 ? (
        <EmptyState message="No events yet." action={{ label: 'Create event', href: '/events/create' }} />
      ) : (
        <DataTable data={events.data} columns={columns} pageSize={10} />
      ))}
    </div>
  );
}
