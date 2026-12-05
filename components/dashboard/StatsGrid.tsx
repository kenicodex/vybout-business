import { Briefcase, Eye, Megaphone, Radio, Users, CalendarDays } from 'lucide-react';
import { StatCard } from '@/components/business';
import { formatCount } from '@/lib/format';
import type { DashboardSummary } from '@/types/business';

export default function StatsGrid({ summary }: { summary: DashboardSummary }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <StatCard title="Profile views" value={formatCount(summary.profileViews)} hint="Last 30 days" icon={Eye} />
      <StatCard title="Post reach" value={formatCount(summary.postReach)} hint="Posts tagged to your places" icon={Radio} />
      <StatCard title="Event views" value={formatCount(summary.eventViews)} icon={CalendarDays} />
      <StatCard title="Active promotions" value={formatCount(summary.activePromotions)} icon={Megaphone} />
      <StatCard title="Open creator jobs" value={formatCount(summary.openJobs)} icon={Briefcase} />
      <StatCard title="Pending applications" value={formatCount(summary.pendingApplications)} icon={Users} />
    </div>
  );
}
