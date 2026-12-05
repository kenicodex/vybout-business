'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader, Panel } from '@/components/business';
import { LocationForm } from '@/components/business/LocationForm';
import { useBusiness } from '@/context/BusinessProvider';
import { businessService } from '@/services/businessService';
import { ApiError } from '@/lib/apiClient';

export default function NewListingPage() {
  const router = useRouter();
  const { business } = useBusiness();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader title="Add location" backHref="/listings" backLabel="Locations" />
      <Panel>
        <LocationForm
          submitLabel="Create location"
          error={error}
          onSubmit={async (input) => {
            setError(null);
            try {
              await businessService.createLocation(business!.id, input);
              router.push('/listings');
            } catch (err) {
              setError(err instanceof ApiError ? err.message : 'Could not create the location.');
            }
          }}
        />
      </Panel>
    </div>
  );
}
