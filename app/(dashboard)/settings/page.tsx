'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from '@/components/ui/Button';
import { ErrorBlock, Field, LoadingBlock, PageHeader, Panel, inputClass } from '@/components/business';
import { useAsync } from '@/hooks/useAsync';
import { LISTING_CATEGORIES, type ListingCategory } from '@/types/business';
import { profileSchema, type ProfileFormData } from '@/lib/yupSchemas/businessSchemas';
import { businessService } from '@/services/businessService';

export default function SettingsPage() {
  const profile = useAsync(() => businessService.getProfile(), []);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  if (profile.loading) return <LoadingBlock />;
  if (profile.error || !profile.data) return <ErrorBlock message={profile.error ?? 'Could not load profile'} onRetry={profile.reload} />;

  return (
    <SettingsForm
      key={profile.data.id}
      initial={profile.data}
      saved={saved}
      saveError={saveError}
      onSaved={() => {
        setSaved(true);
        setSaveError(null);
        profile.reload();
      }}
      onError={(message) => {
        setSaved(false);
        setSaveError(message);
      }}
    />
  );
}

function SettingsForm({
  initial,
  saved,
  saveError,
  onSaved,
  onError,
}: {
  initial: { id: string; name: string; email: string; phone: string; address: string; category: ListingCategory };
  saved: boolean;
  saveError: string | null;
  onSaved: () => void;
  onError: (message: string) => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormData>({
    resolver: yupResolver(profileSchema),
    defaultValues: {
      name: initial.name,
      email: initial.email,
      phone: initial.phone,
      address: initial.address,
      category: initial.category,
    },
  });

  const onSubmit = async (data: ProfileFormData) => {
    try {
      await businessService.updateProfile({ ...data, category: data.category as ListingCategory });
      onSaved();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not save your profile.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Business profile" description="The details people see about your business." />
      <Panel>
        <form className="grid gap-5 md:grid-cols-2" onSubmit={handleSubmit(onSubmit)} noValidate>
          <Field label="Business name" error={errors.name?.message}>
            <input className={inputClass} {...register('name')} />
          </Field>
          <Field label="Primary category" error={errors.category?.message}>
            <select className={inputClass} {...register('category')}>
              {LISTING_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Contact email" error={errors.email?.message}>
            <input type="email" className={inputClass} {...register('email')} />
          </Field>
          <Field label="Phone" error={errors.phone?.message}>
            <input className={inputClass} {...register('phone')} />
          </Field>
          <div className="md:col-span-2">
            <Field label="Address" error={errors.address?.message}>
              <input className={inputClass} {...register('address')} />
            </Field>
          </div>
          {saveError && <p className="text-sm text-red-600 md:col-span-2">{saveError}</p>}
          {saved && <p className="text-sm text-green-700 md:col-span-2">Profile saved.</p>}
          <div className="md:col-span-2">
            <Button type="submit" variant="primary" loading={isSubmitting}>
              Save changes
            </Button>
          </div>
        </form>
      </Panel>
    </div>
  );
}
