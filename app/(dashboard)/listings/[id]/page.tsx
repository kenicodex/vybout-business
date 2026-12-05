'use client';
import { use, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Eye, Calendar, Star, MessageSquare, Megaphone } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Status } from '@/components/ui/Status';
import { ErrorBlock, Field, LoadingBlock, PageHeader, Panel, StatCard, inputClass } from '@/components/business';
import { useAsync } from '@/hooks/useAsync';
import { formatCount, formatDate, formatNaira } from '@/lib/format';
import { listingStatusView, statusLabel } from '@/lib/status';
import { promotionSchema, type PromotionFormData } from '@/lib/yupSchemas/businessSchemas';
import { businessService } from '@/services/businessService';

const PRICE_PER_DAY = 15_000;

export default function ListingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const listing = useAsync(() => businessService.getListing(id), [id]);
  const analytics = useAsync(() => businessService.getListingAnalytics(id), [id]);
  const [promoted, setPromoted] = useState<string | null>(null);
  const [promoteError, setPromoteError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PromotionFormData>({ resolver: yupResolver(promotionSchema), defaultValues: { days: 7 } });
  const days = Number(watch('days')) || 0;

  const onPromote = async (data: PromotionFormData) => {
    setPromoteError(null);
    try {
      const promotion = await businessService.promoteListing(id, data.days);
      setPromoted(`Promotion scheduled from ${formatDate(promotion.startsAt)} to ${formatDate(promotion.endsAt)}.`);
      listing.reload();
    } catch (err) {
      setPromoteError(err instanceof Error ? err.message : 'Could not start the promotion.');
    }
  };

  if (listing.loading) return <LoadingBlock />;
  if (listing.error || !listing.data) {
    return <ErrorBlock message={listing.error ?? 'Listing not found'} onRetry={listing.reload} />;
  }

  const place = listing.data;
  const isApproved = place.status === 'approved';

  return (
    <div className="space-y-8">
      <PageHeader
        title={place.name}
        description={`${place.category} · ${place.address}`}
        backHref="/listings"
        backLabel="Back to listings"
      />

      <div className="flex flex-wrap items-center gap-3">
        <Status variant={listingStatusView[place.status]} label={statusLabel(place.status)} />
        {place.status === 'pending' && (
          <span className="text-sm text-gray-500">Under review. It will appear on Vybout once approved.</span>
        )}
        {place.status === 'rejected' && place.rejectionReason && (
          <span className="text-sm text-red-600">{place.rejectionReason}</span>
        )}
      </div>

      {analytics.loading && <LoadingBlock />}
      {analytics.error && <ErrorBlock message={analytics.error} onRetry={analytics.reload} />}
      {analytics.data && (
        <>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Profile views" value={formatCount(analytics.data.profileViews)} icon={Eye} />
            <StatCard title="Visit posts" value={formatCount(analytics.data.visitPosts)} icon={MessageSquare} />
            <StatCard
              title="Average rating"
              value={analytics.data.reviewCount ? analytics.data.averageRating.toFixed(1) : '—'}
              hint={`${formatCount(analytics.data.reviewCount)} reviews`}
              icon={Star}
            />
            <StatCard title="Upcoming events" value={formatCount(analytics.data.upcomingEvents)} icon={Calendar} />
          </div>
          <Panel title="Profile views this week" className="h-72">
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={analytics.data.profileViewsSeries} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="views" fill="#2563eb" />
              </BarChart>
            </ResponsiveContainer>
          </Panel>
        </>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        <Panel title="Details">
          <dl className="grid grid-cols-[8rem_1fr] gap-y-3 text-sm">
            <dt className="text-gray-500">Opening hours</dt>
            <dd>{place.openingHours}</dd>
            <dt className="text-gray-500">Phone</dt>
            <dd>{place.phone}</dd>
            <dt className="text-gray-500">Description</dt>
            <dd>{place.description}</dd>
          </dl>
        </Panel>

        <Panel title="Promote this place" action={<Megaphone size={18} className="text-blue-600" />}>
          {!isApproved ? (
            <p className="text-sm text-gray-500">You can promote a place once it is approved.</p>
          ) : (
            <form className="space-y-4" onSubmit={handleSubmit(onPromote)} noValidate>
              <p className="text-sm text-gray-600">
                Promoted places appear first in Nearby and Trending. {formatNaira(PRICE_PER_DAY)} per day.
              </p>
              <Field label="Days" error={errors.days?.message} hint={`Total: ${formatNaira(days * PRICE_PER_DAY)}`}>
                <input type="number" min={1} max={30} className={inputClass} {...register('days')} />
              </Field>
              {promoteError && <p className="text-sm text-red-600">{promoteError}</p>}
              {promoted && <p className="text-sm text-green-700">{promoted}</p>}
              <Button type="submit" variant="primary" loading={isSubmitting}>
                Start promotion
              </Button>
              {place.promotedUntil && (
                <p className="text-xs text-gray-500">Currently promoted until {formatDate(place.promotedUntil)}.</p>
              )}
            </form>
          )}
        </Panel>
      </div>
    </div>
  );
}
