'use client';
import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import type { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/table';
import { EmptyState, ErrorBlock, LoadingBlock, PageHeader, Panel, Field, inputClass } from '@/components/business';
import { Status } from '@/components/ui/Status';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAsync } from '@/hooks/useAsync';
import { useBusiness } from '@/context/BusinessProvider';
import { businessService } from '@/services/businessService';
import { eventStatusView, statusLabel } from '@/lib/status';
import { formatCount, formatDateTime, formatKobo, nairaToKobo } from '@/lib/format';
import { ApiError } from '@/lib/apiClient';
import type { Attendee, EventStatus, TicketType } from '@/lib/api/types';

const ticketColumns: ColumnDef<TicketType>[] = [
  { accessorKey: 'name', header: 'Ticket' },
  { accessorKey: 'priceKobo', header: 'Price', cell: ({ row }) => formatKobo(row.original.priceKobo) },
  { accessorKey: 'quantity', header: 'Quantity' },
  { accessorKey: 'sold', header: 'Sold' },
  { accessorKey: 'remaining', header: 'Remaining' },
];

const attendeeColumns: ColumnDef<Attendee>[] = [
  { accessorKey: 'name', header: 'Name', cell: ({ row }) => row.original.name ?? '—' },
  { accessorKey: 'email', header: 'Email' },
  { accessorKey: 'ticketType', header: 'Ticket' },
  { accessorKey: 'code', header: 'Code' },
  { accessorKey: 'status', header: 'Status', cell: ({ row }) => statusLabel(row.original.status) },
];

const STATUS_ACTIONS: { status: EventStatus; label: string }[] = [
  { status: 'PUBLISHED', label: 'Publish' },
  { status: 'DRAFT', label: 'Back to draft' },
  { status: 'CANCELLED', label: 'Cancel event' },
];

export default function EventDetailPage() {
  const { id: eventId } = useParams<{ id: string }>();
  const { business } = useBusiness();
  const businessId = business!.id;
  const events = useAsync(() => businessService.listEvents(businessId), [businessId]);
  const attendees = useAsync(() => businessService.attendees(businessId, eventId), [businessId, eventId]);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const event = events.data?.find((e) => e.id === eventId);

  const changeStatus = async (status: EventStatus) => {
    setActionError(null);
    setBusy(true);
    try {
      await businessService.setEventStatus(businessId, eventId, status);
      events.reload();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Could not change the event status.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title={event?.title ?? 'Event'} backHref="/events" backLabel="Events" />
      {events.loading && <LoadingBlock />}
      {events.error && <ErrorBlock message={events.error} onRetry={events.reload} />}
      {events.data && !event && <EmptyState message="This event was not found for your business." />}
      {event && (
        <>
          <Panel
            title="Details"
            action={<Status variant={eventStatusView[event.status]} label={statusLabel(event.status)} />}
          >
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-gray-500">Type</dt><dd>{event.type}</dd></div>
              <div><dt className="text-gray-500">Starts</dt><dd>{formatDateTime(event.dateTime)}</dd></div>
              <div><dt className="text-gray-500">Venue</dt><dd>{event.venueName}, {event.venueAddress}</dd></div>
              <div><dt className="text-gray-500">Ticket URL</dt><dd>{event.ticketUrl ?? '—'}</dd></div>
              {event.description && <div className="sm:col-span-2"><dt className="text-gray-500">Description</dt><dd>{event.description}</dd></div>}
            </dl>
            <div className="mt-5 flex flex-wrap gap-2">
              {STATUS_ACTIONS.filter((a) => a.status !== event.status).map((a) => (
                <Button key={a.status} variant="outline" size="sm" disabled={busy} onClick={() => changeStatus(a.status)}>
                  {a.label}
                </Button>
              ))}
            </div>
            {actionError && <p role="alert" className="mt-3 rounded bg-red-50 p-2 text-sm text-red-700">{actionError}</p>}
          </Panel>

          <Panel title="Ticket types">
            {event.ticketTypes.length === 0 ? (
              <EmptyState message="No ticket types yet." />
            ) : (
              <DataTable data={event.ticketTypes} columns={ticketColumns} pageSize={10} searchable={false} />
            )}
            <AddTicketType businessId={businessId} eventId={eventId} onAdded={events.reload} />
          </Panel>

          <Panel title="Attendees">
            {attendees.loading && <LoadingBlock />}
            {attendees.error && <ErrorBlock message={attendees.error} onRetry={attendees.reload} />}
            {attendees.data && (attendees.data.length === 0 ? (
              <EmptyState message="No attendees yet." />
            ) : (
              <>
                <p className="mb-3 text-sm text-gray-500">{formatCount(attendees.data.length)} tickets issued</p>
                <DataTable data={attendees.data} columns={attendeeColumns} pageSize={10} />
              </>
            ))}
          </Panel>
        </>
      )}
    </div>
  );
}

function AddTicketType({ businessId, eventId, onAdded }: { businessId: string; eventId: string; onAdded: () => void }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<{ name: string; priceNaira: number; quantity: number }>({
    defaultValues: { name: '', priceNaira: 0, quantity: 1 },
  });

  const submit = async (data: { name: string; priceNaira: number; quantity: number }) => {
    setError(null);
    try {
      await businessService.addTicketType(businessId, eventId, {
        name: data.name,
        priceKobo: nairaToKobo(Number(data.priceNaira)),
        quantity: Number(data.quantity),
      });
      reset();
      setOpen(false);
      onAdded();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not add the ticket type.');
    }
  };

  if (!open) {
    return (
      <div className="mt-4">
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>Add ticket type</Button>
      </div>
    );
  }
  return (
    <form className="mt-4 grid gap-3 sm:grid-cols-4" onSubmit={handleSubmit(submit)} noValidate>
      <Field label="Name" error={errors.name?.message}>
        <input className={inputClass} {...register('name', { required: 'Name is required' })} />
      </Field>
      <Field label="Price (NGN)" error={errors.priceNaira?.message}>
        <input type="number" min={0} className={inputClass} {...register('priceNaira', { min: { value: 0, message: 'Enter 0 or more' } })} />
      </Field>
      <Field label="Quantity" error={errors.quantity?.message}>
        <input type="number" min={1} className={inputClass} {...register('quantity', { min: { value: 1, message: 'At least 1' } })} />
      </Field>
      <div className="flex items-end gap-2">
        <Button type="submit" size="sm" disabled={isSubmitting} loading={isSubmitting}>Save</Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
      </div>
      {error && <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700 sm:col-span-4">{error}</p>}
    </form>
  );
}
