'use client';
import { useState } from 'react';
import { useParams } from 'next/navigation';
import { ErrorBlock, LoadingBlock, PageHeader, Panel, EmptyState } from '@/components/business';
import { Status } from '@/components/ui/Status';
import { LocationForm } from '@/components/business/LocationForm';
import { useAsync } from '@/hooks/useAsync';
import { useBusiness } from '@/context/BusinessProvider';
import { businessService } from '@/services/businessService';
import { locationStatusView, statusLabel } from '@/lib/status';
import { ApiError } from '@/lib/apiClient';

export default function ListingDetailPage() {
  const { id: locationId } = useParams<{ id: string }>();
  const { business } = useBusiness();
  const businessId = business!.id;
  const locations = useAsync(() => businessService.listLocations(businessId), [businessId]);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const location = locations.data?.find((l) => l.id === locationId);

  return (
    <div className="space-y-6">
      <PageHeader title={location?.name ?? 'Location'} backHref="/listings" backLabel="Locations" />
      {locations.loading && <LoadingBlock />}
      {locations.error && <ErrorBlock message={locations.error} onRetry={locations.reload} />}
      {locations.data && !location && <EmptyState message="This location was not found for your business." />}
      {location && (
        <Panel title="Details" action={<Status variant={locationStatusView[location.status]} label={statusLabel(location.status)} />}>
          <LocationForm
            initial={location}
            submitLabel="Save changes"
            error={error}
            onSubmit={async (input) => {
              setError(null);
              setSaved(false);
              try {
                await businessService.updateLocation(businessId, location.id, input);
                setSaved(true);
                locations.reload();
              } catch (err) {
                setError(err instanceof ApiError ? err.message : 'Could not save the location.');
              }
            }}
          />
          {saved && <p className="mt-3 text-sm text-green-700">Saved.</p>}
        </Panel>
      )}
    </div>
  );
}
