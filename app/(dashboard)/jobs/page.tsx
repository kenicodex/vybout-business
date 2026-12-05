'use client';
import Link from 'next/link';
import type { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/table';
import { EmptyState, ErrorBlock, LoadingBlock, PageHeader } from '@/components/business';
import { Status } from '@/components/ui/Status';
import { useAsync } from '@/hooks/useAsync';
import { useBusiness } from '@/context/BusinessProvider';
import { businessService } from '@/services/businessService';
import { campaignStatusView, statusLabel } from '@/lib/status';
import { formatDate, formatKobo } from '@/lib/format';
import type { Campaign } from '@/lib/api/types';

const columns: ColumnDef<Campaign>[] = [
  { accessorKey: 'title', header: 'Title', cell: ({ row }) => <Link className="font-medium hover:underline" href={`/jobs/${row.original.id}`}>{row.original.title}</Link> },
  { accessorKey: 'budgetKobo', header: 'Budget', cell: ({ row }) => formatKobo(row.original.budgetKobo) },
  { accessorKey: 'deadline', header: 'Deadline', cell: ({ row }) => formatDate(row.original.deadline) },
  { accessorKey: 'status', header: 'Status', cell: ({ row }) => <Status variant={campaignStatusView[row.original.status]} label={statusLabel(row.original.status)} /> },
];

export default function JobsPage() {
  const { business } = useBusiness();
  const id = business!.id;
  const campaigns = useAsync(() => businessService.listCampaigns(id), [id]);

  return (
    <div className="space-y-6">
      <PageHeader title="Creator campaigns" description="Hire creators for content. The campaign budget is held in escrow from your wallet when you hire." action={{ label: 'New campaign', href: '/jobs/create' }} />
      {campaigns.loading && <LoadingBlock />}
      {campaigns.error && <ErrorBlock message={campaigns.error} onRetry={campaigns.reload} />}
      {campaigns.data && (campaigns.data.length === 0 ? (
        <EmptyState message="No campaigns yet." action={{ label: 'New campaign', href: '/jobs/create' }} />
      ) : (
        <DataTable data={campaigns.data} columns={columns} pageSize={10} />
      ))}
    </div>
  );
}
