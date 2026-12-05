'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from '@/components/ui/Button';
import { Field, PageHeader, Panel, inputClass } from '@/components/business';
import { LISTING_CATEGORIES, type ListingCategory } from '@/types/business';
import { listingSchema, type ListingFormData } from '@/lib/yupSchemas/listingSchema';
import { businessService } from '@/services/businessService';

export default function NewListingPage() {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ListingFormData>({
    resolver: yupResolver(listingSchema),
    defaultValues: { name: '', category: 'Restaurants', description: '', address: '', openingHours: '', phone: '' },
  });

  const onSubmit = async (data: ListingFormData) => {
    setSubmitError(null);
    try {
      await businessService.createListing({ ...data, category: data.category as ListingCategory });
      router.push('/listings');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Could not save the listing. Try again.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Add a place" backHref="/listings" backLabel="Back to listings" />
      <Panel>
        <form className="grid gap-5 md:grid-cols-2" onSubmit={handleSubmit(onSubmit)} noValidate>
          <Field label="Place name" error={errors.name?.message}>
            <input className={inputClass} {...register('name')} />
          </Field>
          <Field label="Category" error={errors.category?.message}>
            <select className={inputClass} {...register('category')}>
              {LISTING_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Address" error={errors.address?.message}>
            <input className={inputClass} placeholder="Street, area, Lagos" {...register('address')} />
          </Field>
          <Field label="Phone" error={errors.phone?.message}>
            <input className={inputClass} {...register('phone')} />
          </Field>
          <Field label="Opening hours" error={errors.openingHours?.message} hint="For example: Mon–Sun 12pm – 2am">
            <input className={inputClass} {...register('openingHours')} />
          </Field>
          <div />
          <div className="md:col-span-2">
            <Field label="Description" error={errors.description?.message}>
              <textarea rows={4} className={inputClass} {...register('description')} />
            </Field>
          </div>
          {submitError && <p className="text-sm text-red-600 md:col-span-2">{submitError}</p>}
          <div className="flex gap-3 md:col-span-2">
            <Button type="submit" variant="primary" loading={isSubmitting}>
              Submit for review
            </Button>
            <Button type="button" variant="outline" href="/listings">
              Cancel
            </Button>
          </div>
        </form>
      </Panel>
    </div>
  );
}
