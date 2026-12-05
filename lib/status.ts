import type { StatusVariant } from '@/components/ui/Status';
import { startCase } from './format';

// Maps backend status values (uppercase enums) to the visual variant used by <Status />.
export const campaignStatusView: Record<string, StatusVariant> = {
  OPEN: 'scheduled',
  IN_PROGRESS: 'warning',
  COMPLETED: 'completed',
  CANCELLED: 'error',
  DISPUTED: 'error',
};

export const eventStatusView: Record<string, StatusVariant> = {
  DRAFT: 'draft',
  PUBLISHED: 'active',
  CANCELLED: 'error',
  REMOVED: 'error',
};

export const locationStatusView: Record<string, StatusVariant> = {
  PUBLISHED: 'active',
  HIDDEN: 'draft',
  REMOVED: 'error',
};

export const applicationStatusView: Record<string, StatusVariant> = {
  APPLIED: 'pending',
  HIRED: 'success',
  REJECTED: 'error',
  WITHDRAWN: 'completed',
};

export const deliverableStatusView: Record<string, StatusVariant> = {
  SUBMITTED: 'pending',
  REVISION_REQUESTED: 'warning',
  APPROVED: 'success',
};

export const verificationStatusView: Record<string, StatusVariant> = {
  UNVERIFIED: 'draft',
  PENDING: 'pending',
  VERIFIED: 'success',
  REJECTED: 'error',
};

export function statusLabel(status: string): string {
  return startCase(status.toLowerCase());
}
