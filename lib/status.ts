import type { StatusVariant } from '@/components/ui/Status';
import type {
  ApplicationStatus,
  EventStatus,
  JobStatus,
  ListingStatus,
  PromotionStatus,
} from '@/types/business';
import { startCase } from './format';

// Maps domain statuses to the visual variant and label shown in <Status />.
export const listingStatusView: Record<ListingStatus, StatusVariant> = {
  pending: 'pending',
  approved: 'active',
  rejected: 'error',
};

export const eventStatusView: Record<EventStatus, StatusVariant> = {
  draft: 'draft',
  scheduled: 'scheduled',
  completed: 'completed',
  cancelled: 'error',
};

export const jobStatusView: Record<JobStatus, StatusVariant> = {
  open: 'scheduled',
  in_progress: 'warning',
  delivered: 'pending',
  completed: 'completed',
  cancelled: 'error',
};

export const promotionStatusView: Record<PromotionStatus, StatusVariant> = {
  scheduled: 'scheduled',
  active: 'active',
  ended: 'completed',
};

export const applicationStatusView: Record<ApplicationStatus, StatusVariant> = {
  applied: 'pending',
  accepted: 'success',
  rejected: 'error',
};

export function statusLabel(status: string): string {
  return startCase(status);
}
