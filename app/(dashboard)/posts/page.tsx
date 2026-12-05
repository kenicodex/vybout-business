'use client';
import { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/table';
import { EmptyState, ErrorBlock, LoadingBlock, PageHeader, Panel } from '@/components/business';
import { useAsync } from '@/hooks/useAsync';
import { formatCount, formatDate } from '@/lib/format';
import { businessService } from '@/services/businessService';
import type { BusinessPost } from '@/types/business';

const columns: ColumnDef<BusinessPost>[] = [
  { accessorKey: 'body', header: 'Post' },
  { accessorKey: 'authorName', header: 'Author' },
  { accessorKey: 'listingName', header: 'Place' },
  { accessorKey: 'likeCount', header: 'Likes', cell: ({ row }) => formatCount(row.original.likeCount) },
  { accessorKey: 'commentCount', header: 'Comments' },
  { accessorKey: 'saveCount', header: 'Saves' },
  { accessorKey: 'createdAt', header: 'Posted', cell: ({ row }) => formatDate(row.original.createdAt) },
];

export default function PostsPage() {
  const posts = useAsync(() => businessService.listPosts(), []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Posts about your places"
        description="Visit posts and creator content tagged to your places. Use these to see what people are saying."
      />
      {posts.loading && <LoadingBlock />}
      {posts.error && <ErrorBlock message={posts.error} onRetry={posts.reload} />}
      {posts.data &&
        (posts.data.length === 0 ? (
          <EmptyState message="No posts tagged to your places yet." />
        ) : (
          <Panel>
            <DataTable data={posts.data} columns={columns} pageSize={10} />
          </Panel>
        ))}
    </div>
  );
}
