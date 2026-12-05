'use client';
import { PageHeader, LoadingBlock, ErrorBlock } from '@/components/business';
import StatsGrid from '@/components/dashboard/StatsGrid';
import ProfileViewsChart from '@/components/dashboard/ProfileViewsChart';
import CreatorJobsCard from '@/components/dashboard/CreatorJobsCard';
import PostsCard from '@/components/dashboard/PostsCard';
import { useAsync } from '@/hooks/useAsync';
import { businessService } from '@/services/businessService';

export default function DashboardPage() {
  const summary = useAsync(() => businessService.getSummary(), []);
  const jobs = useAsync(() => businessService.listJobs(), []);
  const posts = useAsync(() => businessService.listPosts(), []);

  return (
    <div className="space-y-8">
      <PageHeader title="Business insights" description="How people are finding and engaging with your places." />

      {summary.loading && <LoadingBlock />}
      {summary.error && <ErrorBlock message={summary.error} onRetry={summary.reload} />}
      {summary.data && (
        <>
          <StatsGrid summary={summary.data} />
          <div className="grid gap-8 lg:grid-cols-2">
            <ProfileViewsChart series={summary.data.profileViewsSeries} />
            {jobs.data ? <CreatorJobsCard jobs={jobs.data} /> : <LoadingBlock />}
          </div>
        </>
      )}

      {posts.loading && <LoadingBlock />}
      {posts.error && <ErrorBlock message={posts.error} onRetry={posts.reload} />}
      {posts.data && <PostsCard posts={posts.data} />}
    </div>
  );
}
