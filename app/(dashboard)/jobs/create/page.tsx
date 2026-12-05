'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { PageHeader, Panel, inputClass } from '@/components/business';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useBusiness } from '@/context/BusinessProvider';
import { businessService } from '@/services/businessService';
import { campaignSchema, type CampaignFormData } from '@/lib/yupSchemas/businessSchemas';
import { nairaToKobo } from '@/lib/format';
import { ApiError } from '@/lib/apiClient';

export default function CreateCampaignPage() {
  const router = useRouter();
  const { business } = useBusiness();
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting, isValid } } = useForm<CampaignFormData>({
    resolver: yupResolver(campaignSchema) as never,
    mode: 'onChange',
    defaultValues: { title: '', description: '', deliverables: '', budgetNaira: undefined as unknown as number, deadline: '' },
  });

  const submit = async (data: CampaignFormData) => {
    setError(null);
    try {
      await businessService.createCampaign({
        businessId: business!.id,
        title: data.title,
        description: data.description,
        deliverables: data.deliverables,
        budgetKobo: nairaToKobo(Number(data.budgetNaira)),
        deadline: new Date(data.deadline).toISOString(),
      });
      router.push('/jobs');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not create the campaign.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="New campaign" backHref="/jobs" backLabel="Creator campaigns" />
      <Panel>
        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit(submit)} noValidate>
          <Input label="Title" className="md:col-span-2" {...register('title')} error={errors.title?.message} />
          <label className="flex flex-col gap-1 text-sm md:col-span-2">
            <span className="font-medium text-gray-700">Brief</span>
            <textarea rows={4} className={inputClass} {...register('description')} />
            {errors.description && <span className="text-xs text-red-600">{errors.description.message}</span>}
          </label>
          <label className="flex flex-col gap-1 text-sm md:col-span-2">
            <span className="font-medium text-gray-700">Deliverables</span>
            <textarea rows={2} className={inputClass} placeholder="e.g. 1 reel (30s), 3 photos" {...register('deliverables')} />
            {errors.deliverables && <span className="text-xs text-red-600">{errors.deliverables.message}</span>}
          </label>
          <Input label="Budget (NGN)" type="number" min={0} step="any" {...register('budgetNaira')} error={errors.budgetNaira?.message} />
          <Input label="Deadline" type="datetime-local" {...register('deadline')} error={errors.deadline?.message} />
          {error && <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700 md:col-span-2">{error}</p>}
          <div className="md:col-span-2">
            <Button type="submit" disabled={isSubmitting || !isValid} loading={isSubmitting}>Post campaign</Button>
          </div>
        </form>
      </Panel>
    </div>
  );
}
