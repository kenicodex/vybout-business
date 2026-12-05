'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from '@/components/ui/Button';
import { ErrorBlock, Field, LoadingBlock, PageHeader, Panel, inputClass } from '@/components/business';
import { useAsync } from '@/hooks/useAsync';
import { EVENT_TYPES, type EventType } from '@/types/business';
import { eventSchema, type EventFormData } from '@/lib/yupSchemas/businessSchemas';
import { businessService } from '@/services/businessService';

export default function CreateEventPage() {
  const router = useRouter();
  const listings = useAsync(() => businessService.listListings(), []);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EventFormData>({
    resolver: yupResolver(eventSchema),
    defaultValues: { title: '', type: 'Parties', description: '', listingId: '', startsAt: '', ticketUrl: '', status: 'scheduled' },
  });

  const approved = listings.data?.filter((l) => l.status === 'approved') ?? [];

  const onSubmit = async (data: EventFormData) => {
    setSubmitError(null);
    const place = approved.find((l) => l.id === data.listingId);
    if (!place) {
      setSubmitError('Choose one of your approved places as the venue.');
      return;
    }
    try {
      await businessService.createEvent({
        title: data.title,
        type: data.type as EventType,
        description: data.description,
        listingId: place.id,
        venueName: place.name,
        venueAddress: place.address,
        startsAt: new Date(data.startsAt).toISOString(),
        ticketUrl: data.ticketUrl ?? '',
        status: data.status as 'draft' | 'scheduled',
      });
      router.push('/events');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Could not create the event. Try again.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Create event" backHref="/events" backLabel="Back to events" />
      {listings.loading && <LoadingBlock />}
      {listings.error && <ErrorBlock message={listings.error} onRetry={listings.reload} />}
      {listings.data && approved.length === 0 && (
        <ErrorBlock message="You need an approved place before you can create an event." />
      )}
      {approved.length > 0 && (
        <Panel>
          <form className="grid gap-5 md:grid-cols-2" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Field label="Event title" error={errors.title?.message}>
              <input className={inputClass} {...register('title')} />
            </Field>
            <Field label="Event type" error={errors.type?.message}>
              <select className={inputClass} {...register('type')}>
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Venue" error={errors.listingId?.message}>
              <select className={inputClass} {...register('listingId')}>
                <option value="">Choose a place</option>
                {approved.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Starts" error={errors.startsAt?.message}>
              <input type="datetime-local" className={inputClass} {...register('startsAt')} />
            </Field>
            <Field label="Ticket link (optional)" error={errors.ticketUrl?.message}>
              <input className={inputClass} placeholder="https://" {...register('ticketUrl')} />
            </Field>
            <Field label="Status" error={errors.status?.message}>
              <select className={inputClass} {...register('status')}>
                <option value="scheduled">Publish now</option>
                <option value="draft">Save as draft</option>
              </select>
            </Field>
            <div className="md:col-span-2">
              <Field label="Description" error={errors.description?.message}>
                <textarea rows={4} className={inputClass} {...register('description')} />
              </Field>
            </div>
            {submitError && <p className="text-sm text-red-600 md:col-span-2">{submitError}</p>}
            <div className="flex gap-3 md:col-span-2">
              <Button type="submit" variant="primary" loading={isSubmitting}>
                Save event
              </Button>
              <Button type="button" variant="outline" href="/events">
                Cancel
              </Button>
            </div>
          </form>
        </Panel>
      )}
    </div>
  );
}
