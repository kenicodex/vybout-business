'use client';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { inputClass } from '@/components/business';
import { LISTING_CATEGORIES } from '@/types/business';
import { locationSchema, type LocationFormData } from '@/lib/yupSchemas/businessSchemas';
import type { LocationInput } from '@/services/businessService';
import type { Location } from '@/lib/api/types';

// Shared by create and edit. Submits the backend's location shape.
export function LocationForm({
  initial,
  submitLabel,
  onSubmit,
  error,
}: {
  initial?: Location;
  submitLabel: string;
  onSubmit: (input: LocationInput) => Promise<void>;
  error: string | null;
}) {
  const methods = useForm<LocationFormData>({
    resolver: yupResolver(locationSchema) as never,
    mode: 'onChange',
    defaultValues: {
      name: initial?.name ?? '',
      category: (initial?.category as LocationFormData['category']) ?? LISTING_CATEGORIES[0],
      address: initial?.address ?? '',
      city: initial?.city ?? '',
      lat: initial?.lat ?? (undefined as unknown as number),
      lng: initial?.lng ?? (undefined as unknown as number),
      openingHours: initial?.openingHours ?? '',
      phone: initial?.phone ?? '',
    },
  });
  const { formState: { errors, isSubmitting, isValid } } = methods;

  const submit = (data: LocationFormData) =>
    onSubmit({
      name: data.name,
      category: data.category,
      address: data.address,
      city: data.city || undefined,
      lat: data.lat,
      lng: data.lng,
      openingHours: data.openingHours,
      phone: data.phone || undefined,
    });

  return (
    <form className="grid gap-4 md:grid-cols-2" onSubmit={methods.handleSubmit(submit)} noValidate>
      <Input label="Name" {...methods.register('name')} error={errors.name?.message} />
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium text-gray-700">Category</span>
        <select className={inputClass} {...methods.register('category')}>
          {LISTING_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        {errors.category && <span className="text-xs text-red-600">{errors.category.message}</span>}
      </label>
      <Input label="Address" className="md:col-span-2" {...methods.register('address')} error={errors.address?.message} />
      <Input label="City (optional)" {...methods.register('city')} error={errors.city?.message} />
      <Input label="Phone (optional)" {...methods.register('phone')} error={errors.phone?.message} />
      <Input label="Latitude" type="number" step="any" {...methods.register('lat')} error={errors.lat?.message} />
      <Input label="Longitude" type="number" step="any" {...methods.register('lng')} error={errors.lng?.message} />
      <Input label="Opening hours" className="md:col-span-2" {...methods.register('openingHours')} error={errors.openingHours?.message} />
      {error && <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700 md:col-span-2">{error}</p>}
      <div className="md:col-span-2">
        <Button type="submit" disabled={isSubmitting || !isValid} loading={isSubmitting}>{submitLabel}</Button>
      </div>
    </form>
  );
}
