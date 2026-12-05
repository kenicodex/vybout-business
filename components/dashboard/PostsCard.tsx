'use client';
import { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/table';
import { Panel } from '@/components/business';
import { formatCount, formatDate } from '@/lib/format';
import type { BusinessPost } from '@/types/business';

const columns: ColumnDef<BusinessPost>[] = [
  { accessorKey: 'body', header: 'Post' },
  { accessorKey: 'listingName', header: 'Place' },
  { accessorKey: 'likeCount', header: 'Likes', cell: ({ row }) => formatCount(row.original.likeCount) },
  { accessorKey: 'commentCount', header: 'Comments' },
  { accessorKey: 'createdAt', header: 'Posted', cell: ({ row }) => formatDate(row.original.createdAt) },
];

export default function PostsCard({ posts }: { posts: BusinessPost[] }) {
  return (
    <Panel title="Recent posts about your places">
      <DataTable data={posts} columns={columns} pageSize={5} searchable={false} />
    </Panel>
  );
}
