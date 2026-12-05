'use client';
import Link from 'next/link';
import { Briefcase, CalendarDays, MapPin, Star, Ticket, Wallet } from 'lucide-react';
import { EmptyState, ErrorBlock, LoadingBlock, PageHeader, Panel, StatCard } from '@/components/business';
import { Status } from '@/components/ui/Status';
import { useAsync } from '@/hooks/useAsync';
import { formatCount, formatDate, formatKobo } from '@/lib/format';
import { businessService } from '@/services/businessService';
import { useBusiness } from '@/context/BusinessProvider';
import { campaignStatusView, statusLabel } from '@/lib/status';

export default function DashboardPage() {
  const { business } = useBusiness();
  const id = business!.id;
  const analytics = useAsync(() => businessService.getAnalytics(id), [id]);
  const campaigns = useAsync(() => businessService.listCampaigns(id), [id]);

  const a = analytics.data;
  return (
    <div className="space-y-8">
      <PageHeader title="Business insights" description="Live numbers from your locations, events, campaigns and wallet." />

      {analytics.loading && <LoadingBlock />}
      {analytics.error && <ErrorBlock message={analytics.error} onRetry={analytics.reload} />}
      {a && (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard title="Locations" value={formatCount(a.locations)} icon={MapPin} />
          <StatCard
            title="Average rating"
            value={a.reviews.count ? a.reviews.averageRating.toFixed(1) : '—'}
            hint={`${formatCount(a.reviews.count)} reviews`}
            icon={Star}
          />
          <StatCard title="Events" value={formatCount(a.events)} icon={CalendarDays} />
          <StatCard
            title="Tickets sold"
            value={formatCount(a.tickets.sold)}
            hint={`${formatKobo(a.tickets.revenueKobo)} gross`}
            icon={Ticket}
          />
          <StatCard
            title="Active campaigns"
            value={formatCount(a.campaigns.active)}
            hint={`${a.campaigns.completed} completed`}
            icon={Briefcase}
          />
          <StatCard title="Wallet balance" value={formatKobo(a.walletBalanceKobo)} icon={Wallet} />
        </div>
      )}

      {campaigns.loading && <LoadingBlock />}
      {campaigns.error && <ErrorBlock message={campaigns.error} onRetry={campaigns.reload} />}
      {campaigns.data && (
        <Panel title="Creator campaigns" action={<Link href="/jobs" className="text-sm text-blue-600 hover:underline">View all</Link>}>
          {campaigns.data.length === 0 ? (
            <EmptyState message="No campaigns yet." action={{ label: 'Create a campaign', href: '/jobs/create' }} />
          ) : (
            <ul className="divide-y">
              {campaigns.data.slice(0, 5).map((c) => (
                <li key={c.id} className="flex items-center justify-between py-3 text-sm">
                  <Link href={`/jobs/${c.id}`} className="font-medium text-gray-900 hover:underline">{c.title}</Link>
                  <span className="flex items-center gap-3 text-gray-500">
                    {formatKobo(c.budgetKobo)} · due {formatDate(c.deadline)}
                    <Status variant={campaignStatusView[c.status]} label={statusLabel(c.status)} />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      )}
    </div>
  );
}
