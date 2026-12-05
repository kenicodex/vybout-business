'use client';
import Link from 'next/link';
import { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/table';
import { EmptyState, ErrorBlock, LoadingBlock, PageHeader, Panel } from '@/components/business';
import { Status } from '@/components/ui/Status';
import { useAsync } from '@/hooks/useAsync';
import { formatDate, formatNaira } from '@/lib/format';
import { jobStatusView, statusLabel } from '@/lib/status';
import { businessService } from '@/services/businessService';
import type { Job } from '@/types/business';

const columns: ColumnDef<Job>[] = [
  {
    accessorKey: 'title',
    header: 'Job',
    cell: ({ row }) => (
      <Link href={`/jobs/${row.original.id}`} className="font-medium text-blue-700 hover:underline">
        {row.original.title}
      </Link>
    ),
  },
  { accessorKey: 'budget', header: 'Budget', cell: ({ row }) => formatNaira(row.original.budget) },
  { accessorKey: 'deadline', header: 'Deadline', cell: ({ row }) => formatDate(row.original.deadline) },
  { accessorKey: 'creatorName', header: 'Creator', cell: ({ row }) => row.original.creatorName ?? '—' },
  { accessorKey: 'applicationCount', header: 'Applications' },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => <Status variant={jobStatusView[row.original.status]} label={statusLabel(row.original.status)} />,
  },
];

export default function JobsPage() {
  const jobs = useAsync(() => businessService.listJobs(), []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Creator jobs"
        description="Hire local creators to make content for your places. Vybout keeps a commission on each completed job."
        action={{ label: 'Post a job', href: '/jobs/create' }}
      />
      {jobs.loading && <LoadingBlock />}
      {jobs.error && <ErrorBlock message={jobs.error} onRetry={jobs.reload} />}
      {jobs.data &&
        (jobs.data.length === 0 ? (
          <EmptyState message="You haven't posted any creator jobs yet." action={{ label: 'Post a job', href: '/jobs/create' }} />
        ) : (
          <Panel>
            <DataTable data={jobs.data} columns={columns} pageSize={10} />
          </Panel>
        ))}
    </div>
  );
}
