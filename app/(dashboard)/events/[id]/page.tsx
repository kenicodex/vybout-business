'use client';
import { use } from 'react';
import { Eye, Calendar, Ticket } from 'lucide-react';
import { Status } from '@/components/ui/Status';
import { ErrorBlock, LoadingBlock, PageHeader, Panel, StatCard } from '@/components/business';
import { useAsync } from '@/hooks/useAsync';
import { formatCount, formatDateTime } from '@/lib/format';
import { eventStatusView, statusLabel } from '@/lib/status';
import { businessService } from '@/services/businessService';

export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const event = useAsync(() => businessService.getEvent(id), [id]);

  if (event.loading) return <LoadingBlock />;
  if (event.error || !event.data) {
    return <ErrorBlock message={event.error ?? 'Event not found'} onRetry={event.reload} />;
  }

  const e = event.data;
  return (
    <div className="space-y-8">
      <PageHeader title={e.title} description={`${e.type} · ${e.venueName}`} backHref="/events" backLabel="Back to events" />
      <div className="flex items-center gap-3">
        <Status variant={eventStatusView[e.status]} label={statusLabel(e.status)} />
      </div>
      <div className="grid gap-6 sm:grid-cols-3">
        <StatCard title="Event views" value={formatCount(e.views)} icon={Eye} />
        <StatCard title="Starts" value={formatDateTime(e.startsAt)} icon={Calendar} />
        <StatCard title="Ticket link" value={e.ticketUrl ? 'Added' : 'Not added'} icon={Ticket} />
      </div>
      <Panel title="Details">
        <dl className="grid grid-cols-[8rem_1fr] gap-y-3 text-sm">
          <dt className="text-gray-500">Venue</dt>
          <dd>{e.venueName}, {e.venueAddress}</dd>
          <dt className="text-gray-500">Description</dt>
          <dd>{e.description}</dd>
          <dt className="text-gray-500">Ticket link</dt>
          <dd className="break-all">{e.ticketUrl || '—'}</dd>
        </dl>
      </Panel>
    </div>
  );
}
