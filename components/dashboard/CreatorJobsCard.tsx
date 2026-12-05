import Link from 'next/link';
import { EmptyState, Panel } from '@/components/business';
import { Status } from '@/components/ui/Status';
import { formatNaira } from '@/lib/format';
import { jobStatusView, statusLabel } from '@/lib/status';
import type { Job } from '@/types/business';

export default function CreatorJobsCard({ jobs }: { jobs: Job[] }) {
  const recent = jobs.slice(0, 5);
  return (
    <Panel
      title="Creator jobs"
      action={
        <Link href="/jobs" className="text-sm text-blue-600 hover:text-blue-800">
          View all
        </Link>
      }
    >
      {recent.length === 0 ? (
        <EmptyState message="No creator jobs yet." action={{ label: 'Post a job', href: '/jobs/create' }} />
      ) : (
        <ul className="divide-y divide-gray-100">
          {recent.map((job) => (
            <li key={job.id} className="flex items-center justify-between gap-3 py-3">
              <div>
                <Link href={`/jobs/${job.id}`} className="font-medium text-gray-900 hover:underline">
                  {job.title}
                </Link>
                <p className="text-xs text-gray-500">
                  {formatNaira(job.budget)} · {job.applicationCount} applications
                </p>
              </div>
              <Status variant={jobStatusView[job.status]} label={statusLabel(job.status)} />
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
