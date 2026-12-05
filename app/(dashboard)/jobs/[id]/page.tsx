'use client';
import { use, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/table';
import { Button } from '@/components/ui/Button';
import { Status } from '@/components/ui/Status';
import { ErrorBlock, LoadingBlock, PageHeader, Panel } from '@/components/business';
import { useAsync } from '@/hooks/useAsync';
import { formatDate, formatNaira } from '@/lib/format';
import { applicationStatusView, jobStatusView, statusLabel } from '@/lib/status';
import { businessService } from '@/services/businessService';
import type { JobApplication } from '@/types/business';

const COMMISSION_RATE = 0.1;

export default function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const job = useAsync(() => businessService.getJob(id), [id]);
  const applications = useAsync(() => businessService.listApplications(id), [id]);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const refresh = () => {
    job.reload();
    applications.reload();
  };

  const accept = async (applicationId: string) => {
    setBusy(true);
    setActionError(null);
    try {
      await businessService.acceptApplication(id, applicationId);
      refresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not accept this creator.');
    } finally {
      setBusy(false);
    }
  };

  const complete = async () => {
    setBusy(true);
    setActionError(null);
    try {
      await businessService.completeJob(id);
      refresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not complete this job.');
    } finally {
      setBusy(false);
    }
  };

  const columns: ColumnDef<JobApplication>[] = [
    { accessorKey: 'creatorName', header: 'Creator' },
    {
      accessorKey: 'portfolioUrl',
      header: 'Portfolio',
      cell: ({ row }) => (
        <a href={row.original.portfolioUrl} target="_blank" rel="noreferrer" className="text-blue-700 hover:underline">
          View
        </a>
      ),
    },
    { accessorKey: 'message', header: 'Pitch' },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => (
        <Status variant={applicationStatusView[row.original.status]} label={statusLabel(row.original.status)} />
      ),
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) =>
        row.original.status === 'applied' && job.data?.status === 'open' ? (
          <Button size="sm" variant="primary" disabled={busy} onClick={() => accept(row.original.id)}>
            Accept
          </Button>
        ) : null,
    },
  ];

  if (job.loading) return <LoadingBlock />;
  if (job.error || !job.data) return <ErrorBlock message={job.error ?? 'Job not found'} onRetry={job.reload} />;

  const j = job.data;
  const commission = j.budget * COMMISSION_RATE;

  return (
    <div className="space-y-8">
      <PageHeader title={j.title} description={j.location} backHref="/jobs" backLabel="Back to creator jobs" />

      <div className="flex flex-wrap items-center gap-4">
        <Status variant={jobStatusView[j.status]} label={statusLabel(j.status)} />
        <span className="text-sm text-gray-600">Budget {formatNaira(j.budget)} · Deadline {formatDate(j.deadline)}</span>
        {j.status === 'delivered' && (
          <Button variant="primary" disabled={busy} onClick={complete}>
            Approve and complete
          </Button>
        )}
      </div>

      {actionError && <ErrorBlock message={actionError} />}

      <div className="grid gap-8 lg:grid-cols-2">
        <Panel title="Brief">
          <dl className="grid grid-cols-[8rem_1fr] gap-y-3 text-sm">
            <dt className="text-gray-500">Brief</dt>
            <dd>{j.brief}</dd>
            <dt className="text-gray-500">Deliverables</dt>
            <dd>{j.deliverables}</dd>
            <dt className="text-gray-500">Creator</dt>
            <dd>{j.creatorName ?? 'Not hired yet'}</dd>
            {j.deliverableUrl && (
              <>
                <dt className="text-gray-500">Delivered</dt>
                <dd className="break-all">
                  <a href={j.deliverableUrl} target="_blank" rel="noreferrer" className="text-blue-700 hover:underline">
                    {j.deliverableUrl}
                  </a>
                </dd>
              </>
            )}
          </dl>
        </Panel>
        <Panel title="Payment">
          <dl className="grid grid-cols-[10rem_1fr] gap-y-3 text-sm">
            <dt className="text-gray-500">Job budget</dt>
            <dd>{formatNaira(j.budget)}</dd>
            <dt className="text-gray-500">Vybout commission ({COMMISSION_RATE * 100}%)</dt>
            <dd>{formatNaira(commission)}</dd>
            <dt className="text-gray-500">Creator payout</dt>
            <dd>{formatNaira(j.budget - commission)}</dd>
          </dl>
        </Panel>
      </div>

      <Panel title={`Applications (${applications.data?.length ?? 0})`}>
        {applications.loading && <LoadingBlock />}
        {applications.error && <ErrorBlock message={applications.error} onRetry={applications.reload} />}
        {applications.data && <DataTable data={applications.data} columns={columns} pageSize={10} searchable={false} />}
      </Panel>
    </div>
  );
}
