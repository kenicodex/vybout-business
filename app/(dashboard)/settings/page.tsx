'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/table';
import { EmptyState, ErrorBlock, Field, LoadingBlock, PageHeader, Panel, inputClass } from '@/components/business';
import { Status } from '@/components/ui/Status';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAsync } from '@/hooks/useAsync';
import { useBusiness } from '@/context/BusinessProvider';
import { businessService, type BusinessUpdate } from '@/services/businessService';
import { LISTING_CATEGORIES } from '@/types/business';
import { statusLabel, verificationStatusView } from '@/lib/status';
import { formatDate } from '@/lib/format';
import { ApiError } from '@/lib/apiClient';
import type { Member } from '@/lib/api/types';

export default function SettingsPage() {
  const { business, reload } = useBusiness();
  const id = business!.id;
  const isOwner = business!.myRole === 'OWNER';
  const canManage = isOwner || business!.myRole === 'ADMIN';
  const history = useAsync(() => businessService.verificationHistory(id), [id]);
  const members = useAsync(() => businessService.listMembers(id), [id]);

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Your business profile, verification and team." />

      <Panel title="Business profile">
        <ProfileForm
          key={[business!.name, business!.category, business!.description, business!.website, business!.phone].join('|')}
          businessId={id}
          canEdit={canManage}
          initial={{
            name: business!.name,
            category: business!.category,
            description: business!.description ?? '',
            website: business!.website ?? '',
            phone: business!.phone ?? '',
          }}
          onSaved={reload}
        />
      </Panel>

      <Panel
        title="Verification"
        action={<Status variant={verificationStatusView[business!.verification]} label={statusLabel(business!.verification)} />}
      >
        {history.loading && <LoadingBlock />}
        {history.error && <ErrorBlock message={history.error} onRetry={history.reload} />}
        {history.data && (history.data.length === 0 ? (
          <EmptyState message="No verification requests yet. Submit one from onboarding." action={{ label: 'Go to onboarding', href: '/onboarding' }} />
        ) : (
          <ul className="divide-y text-sm">
            {history.data.map((v) => (
              <li key={v.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span>{v.legalName}{v.registrationNo ? ` · ${v.registrationNo}` : ''}</span>
                <span className="text-gray-500">
                  Submitted {formatDate(v.submittedAt)} · {statusLabel(v.status)}
                  {v.notes ? ` · ${v.notes}` : ''}
                </span>
              </li>
            ))}
          </ul>
        ))}
      </Panel>

      <MembersPanel
        businessId={id}
        isOwner={isOwner}
        members={members.data}
        loading={members.loading}
        error={members.error}
        onRetry={members.reload}
        onChanged={members.reload}
      />
    </div>
  );
}

function ProfileForm({
  businessId,
  canEdit,
  initial,
  onSaved,
}: {
  businessId: string;
  canEdit: boolean;
  initial: { name: string; category: string; description: string; website: string; phone: string };
  onSaved: () => Promise<void>;
}) {
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting, isDirty } } = useForm({ defaultValues: initial });

  const submit = async (data: typeof initial) => {
    setError(null);
    setSaved(false);
    const payload: BusinessUpdate = {
      name: data.name.trim(),
      category: data.category,
      description: data.description.trim(),
      website: data.website.trim(),
      phone: data.phone.trim(),
    };
    try {
      await businessService.update(businessId, payload);
      setSaved(true);
      await onSaved();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save the profile.');
    }
  };

  return (
    <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit(submit)} noValidate>
      <Field label="Business name" error={errors.name?.message}>
        <input disabled={!canEdit} className={inputClass} {...register('name', { required: 'Business name is required' })} />
      </Field>
      <Field label="Category">
        <select disabled={!canEdit} className={inputClass} {...register('category')}>
          {[...new Set([initial.category, ...LISTING_CATEGORIES])].map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </Field>
      <Field label="Phone">
        <input disabled={!canEdit} className={inputClass} {...register('phone')} />
      </Field>
      <Field label="Website">
        <input disabled={!canEdit} placeholder="https://" className={inputClass} {...register('website')} />
      </Field>
      <Field label="Description" error={errors.description?.message}>
        <textarea disabled={!canEdit} rows={3} className={inputClass} {...register('description')} />
      </Field>
      {error && <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700 md:col-span-2">{error}</p>}
      {saved && !isDirty && <p className="text-sm text-green-700 md:col-span-2">Saved.</p>}
      {canEdit && (
        <div className="md:col-span-2">
          <Button type="submit" disabled={isSubmitting || !isDirty} loading={isSubmitting}>Save profile</Button>
        </div>
      )}
      {!canEdit && <p className="text-xs text-gray-500 md:col-span-2">Only owners and admins can edit the profile.</p>}
    </form>
  );
}

function MembersPanel({
  businessId,
  isOwner,
  members,
  loading,
  error,
  onRetry,
  onChanged,
}: {
  businessId: string;
  isOwner: boolean;
  members: Member[] | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onChanged: () => void;
}) {
  const [actionError, setActionError] = useState<string | null>(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<{ email: string; role: 'ADMIN' | 'STAFF' }>({
    defaultValues: { email: '', role: 'STAFF' },
  });

  const add = async (data: { email: string; role: 'ADMIN' | 'STAFF' }) => {
    setActionError(null);
    try {
      await businessService.addMember(businessId, { email: data.email.trim(), role: data.role });
      reset({ email: '', role: 'STAFF' });
      onChanged();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Could not add the member.');
    }
  };

  const remove = async (userId: string) => {
    setActionError(null);
    try {
      await businessService.removeMember(businessId, userId);
      onChanged();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Could not remove the member.');
    }
  };

  const columns: ColumnDef<Member>[] = [
    { id: 'name', header: 'Name', cell: ({ row }) => row.original.displayName ?? '—' },
    { accessorKey: 'email', header: 'Email' },
    { accessorKey: 'role', header: 'Role', cell: ({ row }) => statusLabel(row.original.role) },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) =>
        isOwner && row.original.role !== 'OWNER' ? (
          <Button variant="ghost" size="sm" onClick={() => remove(row.original.userId)}>Remove</Button>
        ) : null,
    },
  ];

  return (
    <Panel title="Team">
      {loading && <LoadingBlock />}
      {error && <ErrorBlock message={error} onRetry={onRetry} />}
      {members && <DataTable data={members} columns={columns} pageSize={10} searchable={false} />}
      {actionError && <p role="alert" className="mt-3 rounded bg-red-50 p-2 text-sm text-red-700">{actionError}</p>}
      {isOwner && (
        <form className="mt-4 grid gap-3 sm:grid-cols-4" onSubmit={handleSubmit(add)} noValidate>
          <div className="sm:col-span-2">
            <Input
              label="Email of an existing Vybout account"
              type="email"
              {...register('email', { required: 'Email is required' })}
              error={errors.email?.message}
            />
          </div>
          <Field label="Role">
            <select className={inputClass} {...register('role')}>
              <option value="STAFF">Staff</option>
              <option value="ADMIN">Admin</option>
            </select>
          </Field>
          <div className="flex items-end">
            <Button type="submit" disabled={isSubmitting} loading={isSubmitting}>Add member</Button>
          </div>
        </form>
      )}
    </Panel>
  );
}
