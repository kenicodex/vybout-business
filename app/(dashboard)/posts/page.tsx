import { EmptyState, PageHeader } from '@/components/business';

// No business-side posts endpoint exists in the backend yet.
export default function PostsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Posts" description="Posts published from your locations." />
      <EmptyState message="Posts are not available yet. The backend has no endpoint for listing business posts." />
    </div>
  );
}
