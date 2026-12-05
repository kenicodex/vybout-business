'use client';
import { useState } from 'react';
import { useParams } from 'next/navigation';
import type { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/table';
import { EmptyState, ErrorBlock, LoadingBlock, PageHeader, Panel } from '@/components/business';
import { Status } from '@/components/ui/Status';
import { Button } from '@/components/ui/Button';
import { useAsync } from '@/hooks/useAsync';
import { businessService } from '@/services/businessService';
import { applicationStatusView, campaignStatusView, deliverableStatusView, statusLabel } from '@/lib/status';
import { formatDate, formatKobo } from '@/lib/format';
import { ApiError } from '@/lib/apiClient';
import type { CampaignApplication, Deliverable } from '@/lib/api/types';

export default function CampaignDetailPage() {
  const { id: campaignId } = useParams<{ id: string }>();
  const campaign = useAsync(() => businessService.getCampaign(campaignId), [campaignId]);
  const applications = useAsync(() => businessService.listApplications(campaignId), [campaignId]);
  const deliverables = useAsync(() => businessService.listDeliverables(campaignId), [campaignId]);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const c = campaign.data;
  const isOpen = c?.status === 'OPEN';
  const inProgress = c?.status === 'IN_PROGRESS';

  const run = async (fn: () => Promise<unknown>) => {
    setActionError(null);
    setBusy(true);
    try {
      await fn();
      campaign.reload();
      applications.reload();
      deliverables.reload();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'That action did not work. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const applicationColumns: ColumnDef<CampaignApplication>[] = [
    { id: 'creator', header: 'Creator', cell: ({ row }) => row.original.creator.displayName ?? row.original.creator.username ?? 'Creator' },
    { accessorKey: 'message', header: 'Message' },
    { accessorKey: 'appliedAt', header: 'Applied', cell: ({ row }) => formatDate(row.original.appliedAt) },
    { accessorKey: 'status', header: 'Status', cell: ({ row }) => <Status variant={applicationStatusView[row.original.status]} label={statusLabel(row.original.status)} /> },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) =>
        isOpen && row.original.status === 'APPLIED' ? (
          <Button size="sm" disabled={busy} onClick={() => run(() => businessService.hireCreator(campaignId, row.original.id))}>
            Hire
          </Button>
        ) : null,
    },
  ];

  const deliverableColumns: ColumnDef<Deliverable>[] = [
    { accessorKey: 'mediaUrl', header: 'Media', cell: ({ row }) => <a className="text-blue-600 hover:underline" href={row.original.mediaUrl} target="_blank" rel="noreferrer">Open</a> },
    { accessorKey: 'caption', header: 'Caption', cell: ({ row }) => row.original.caption ?? '—' },
    { accessorKey: 'status', header: 'Status', cell: ({ row }) => <Status variant={deliverableStatusView[row.original.status]} label={statusLabel(row.original.status)} /> },
    {
      id: 'review',
      header: '',
      cell: ({ row }) =>
        inProgress && row.original.status !== 'APPROVED' ? (
          <div className="flex gap-2">
            <Button size="sm" disabled={busy} onClick={() => run(() => businessService.reviewDeliverable(campaignId, row.original.id, { decision: 'APPROVE' }))}>
              Approve
            </Button>
            <Button size="sm" variant="outline" disabled={busy} onClick={() => {
              const feedback = window.prompt('What should the creator change?');
              if (feedback && feedback.trim()) {
                run(() => businessService.reviewDeliverable(campaignId, row.original.id, { decision: 'REVISE', feedback: feedback.trim() }));
              }
            }}>
              Request changes
            </Button>
          </div>
        ) : null,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title={c?.title ?? 'Campaign'} backHref="/jobs" backLabel="Creator campaigns" />
      {campaign.loading && <LoadingBlock />}
      {campaign.error && <ErrorBlock message={campaign.error} onRetry={campaign.reload} />}
      {c && (
        <Panel title="Brief" action={<Status variant={campaignStatusView[c.status]} label={statusLabel(c.status)} />}>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="sm:col-span-2"><dt className="text-gray-500">Description</dt><dd className="whitespace-pre-line">{c.description}</dd></div>
            <div className="sm:col-span-2"><dt className="text-gray-500">Deliverables</dt><dd>{c.deliverables}</dd></div>
            <div><dt className="text-gray-500">Budget</dt><dd>{formatKobo(c.budgetKobo)}</dd></div>
            <div><dt className="text-gray-500">Held in escrow</dt><dd>{formatKobo(c.escrowKobo)}</dd></div>
            <div><dt className="text-gray-500">Deadline</dt><dd>{formatDate(c.deadline)}</dd></div>
          </dl>
          {actionError && <p role="alert" className="mt-3 rounded bg-red-50 p-2 text-sm text-red-700">{actionError}</p>}
        </Panel>
      )}

      {c && (
        <Panel title="Applications">
          {applications.loading && <LoadingBlock />}
          {applications.error && <ErrorBlock message={applications.error} onRetry={applications.reload} />}
          {applications.data && (applications.data.length === 0 ? (
            <EmptyState message="No applications yet." />
          ) : (
            <DataTable data={applications.data} columns={applicationColumns} pageSize={10} searchable={false} />
          ))}
        </Panel>
      )}

      {c && (
        <Panel title="Deliverables">
          {deliverables.loading && <LoadingBlock />}
          {deliverables.error && <ErrorBlock message={deliverables.error} onRetry={deliverables.reload} />}
          {deliverables.data && (deliverables.data.length === 0 ? (
            <EmptyState message="No deliverables submitted yet." />
          ) : (
            <DataTable data={deliverables.data} columns={deliverableColumns} pageSize={10} searchable={false} />
          ))}
        </Panel>
      )}
    </div>
  );
}
