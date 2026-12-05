'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from '@/components/ui/Button';
import { ErrorBlock, Field, LoadingBlock, PageHeader, Panel, inputClass } from '@/components/business';
import { useAsync } from '@/hooks/useAsync';
import { formatNaira } from '@/lib/format';
import { jobSchema, type JobFormData } from '@/lib/yupSchemas/businessSchemas';
import { businessService } from '@/services/businessService';

const COMMISSION_RATE = 0.1;

export default function CreateJobPage() {
  const router = useRouter();
  const listings = useAsync(() => businessService.listListings(), []);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<JobFormData>({
    resolver: yupResolver(jobSchema),
    defaultValues: { title: '', brief: '', deliverables: '', listingId: '', location: '', budget: 50_000, deadline: '' },
  });
  const budget = Number(watch('budget')) || 0;

  const approved = listings.data?.filter((l) => l.status === 'approved') ?? [];

  const onSubmit = async (data: JobFormData) => {
    setSubmitError(null);
    try {
      await businessService.createJob({
        title: data.title,
        brief: data.brief,
        deliverables: data.deliverables,
        listingId: data.listingId,
        location: data.location,
        budget: data.budget,
        deadline: new Date(data.deadline).toISOString(),
      });
      router.push('/jobs');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Could not post the job. Try again.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Post a creator job" backHref="/jobs" backLabel="Back to creator jobs" />
      {listings.loading && <LoadingBlock />}
      {listings.error && <ErrorBlock message={listings.error} onRetry={listings.reload} />}
      {listings.data && approved.length === 0 && (
        <ErrorBlock message="You need an approved place before you can post a job." />
      )}
      {approved.length > 0 && (
        <Panel>
          <form className="grid gap-5 md:grid-cols-2" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Field label="Job title" error={errors.title?.message}>
              <input className={inputClass} placeholder="Weekend rooftop reel" {...register('title')} />
            </Field>
            <Field label="For which place?" error={errors.listingId?.message}>
              <select className={inputClass} {...register('listingId')}>
                <option value="">Choose a place</option>
                {approved.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Location" error={errors.location?.message}>
              <input className={inputClass} {...register('location')} />
            </Field>
            <Field label="Deadline" error={errors.deadline?.message}>
              <input type="date" className={inputClass} {...register('deadline')} />
            </Field>
            <Field
              label="Budget (NGN)"
              error={errors.budget?.message}
              hint={`Creator receives ${formatNaira(budget * (1 - COMMISSION_RATE))} after the ${COMMISSION_RATE * 100}% Vybout commission.`}
            >
              <input type="number" min={1} className={inputClass} {...register('budget')} />
            </Field>
            <Field label="Deliverables" error={errors.deliverables?.message} hint="For example: 1 reel (30s), 3 photos">
              <input className={inputClass} {...register('deliverables')} />
            </Field>
            <div className="md:col-span-2">
              <Field label="Brief" error={errors.brief?.message}>
                <textarea rows={5} className={inputClass} {...register('brief')} />
              </Field>
            </div>
            {submitError && <p className="text-sm text-red-600 md:col-span-2">{submitError}</p>}
            <div className="flex gap-3 md:col-span-2">
              <Button type="submit" variant="primary" loading={isSubmitting}>
                Post job
              </Button>
              <Button type="button" variant="outline" href="/jobs">
                Cancel
              </Button>
            </div>
          </form>
        </Panel>
      )}
    </div>
  );
}
