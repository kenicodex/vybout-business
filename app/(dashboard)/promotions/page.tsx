import { EmptyState, PageHeader } from '@/components/business';

// No business-side promotions endpoint exists in the backend yet (placements are admin-only).
export default function PromotionsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Promotions" description="Paid placements for your locations and events." />
      <EmptyState message="Promotions are not available yet. The backend has no endpoint for business promotions." />
    </div>
  );
}
