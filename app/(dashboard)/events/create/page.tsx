'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { EVENT_TYPES } from '@/types/business';
import { ErrorBlock, LoadingBlock, PageHeader, Panel, inputClass } from '@/components/business';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAsync } from '@/hooks/useAsync';
import { useBusiness } from '@/context/BusinessProvider';
import { businessService } from '@/services/businessService';
import { eventSchema, type EventFormData } from '@/lib/yupSchemas/businessSchemas';
import { ApiError } from '@/lib/apiClient';

export default function CreateEventPage() {
  const router = useRouter();
  const { business } = useBusiness();
  const businessId = business!.id;
  const locations = useAsync(() => businessService.listLocations(businessId), [businessId]);
  const [error, setError] = useState<string | null>(null);

  const methods = useForm<EventFormData>({
    resolver: yupResolver(eventSchema) as never,
    mode: 'onChange',
    defaultValues: { title: '', type: EVENT_TYPES[0], description: '', locationId: '', startsAt: '', ticketUrl: '' },
  });
  const { formState: { errors, isSubmitting, isValid } } = methods;

  const submit = async (data: EventFormData) => {
    setError(null);
    // The venue fields are copied from the chosen location, which the backend requires on events.
    const location = locations.data?.find((l) => l.id === data.locationId);
    if (!location) {
      setError('Choose a location for this event.');
      return;
    }
    try {
      await businessService.createEvent(businessId, {
        title: data.title,
        type: data.type,
        description: data.description || undefined,
        locationId: location.id,
        venueName: location.name,
        venueAddress: location.address,
        lat: location.lat,
        lng: location.lng,
        startsAt: new Date(data.startsAt).toISOString(),
        ticketUrl: data.ticketUrl || undefined,
      });
      router.push('/events');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not create the event.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Create event" backHref="/events" backLabel="Events" />
      {locations.loading && <LoadingBlock />}
      {locations.error && <ErrorBlock message={locations.error} onRetry={locations.reload} />}
      {locations.data && locations.data.length === 0 && (
        <ErrorBlock message="Add a location before creating an event." />
      )}
      {locations.data && locations.data.length > 0 && (
        <Panel>
          <form className="grid gap-4 md:grid-cols-2" onSubmit={methods.handleSubmit(submit)} noValidate>
            <Input label="Title" className="md:col-span-2" {...methods.register('title')} error={errors.title?.message} />
            <label className="flex flex-col gap-1 text-sm">
              <span className="font-medium text-gray-700">Type</span>
              <select className={inputClass} {...methods.register('type')}>
                {EVENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              {errors.type && <span className="text-xs text-red-600">{errors.type.message}</span>}
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span className="font-medium text-gray-700">Venue location</span>
              <select className={inputClass} {...methods.register('locationId')}>
                <option value="">Choose a location</option>
                {locations.data.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
              {errors.locationId && <span className="text-xs text-red-600">{errors.locationId.message}</span>}
            </label>
            <Input label="Starts at" type="datetime-local" {...methods.register('startsAt')} error={errors.startsAt?.message} />
            <Input label="Ticket URL (optional)" placeholder="https://" {...methods.register('ticketUrl')} error={errors.ticketUrl?.message} />
            <label className="flex flex-col gap-1 text-sm md:col-span-2">
              <span className="font-medium text-gray-700">Description (optional)</span>
              <textarea rows={4} className={inputClass} {...methods.register('description')} />
              {errors.description && <span className="text-xs text-red-600">{errors.description.message}</span>}
            </label>
            {error && <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700 md:col-span-2">{error}</p>}
            <div className="md:col-span-2">
              <Button type="submit" disabled={isSubmitting || !isValid} loading={isSubmitting}>Create draft event</Button>
            </div>
          </form>
        </Panel>
      )}
    </div>
  );
}
