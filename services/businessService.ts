// Data access for the business dashboard.
//
// With NEXT_PUBLIC_API_URL set, calls the backend under /business. Without it,
// returns the fixtures in lib/mock/business.ts so the dashboard runs standalone.
// Mock writes echo the input back and are not persisted.
//
// The backend wraps every response as { success, message, data }; `unwrap` reads `data`.

import api from '@/lib/apiClient';
import * as mock from '@/lib/mock/business';
import type {
  BusinessEvent,
  BusinessPost,
  BusinessProfile,
  DashboardSummary,
  ID,
  Job,
  JobApplication,
  Listing,
  ListingAnalytics,
  Payment,
  Promotion,
} from '@/types/business';

const useMock = !process.env.NEXT_PUBLIC_API_URL;

const delay = <T,>(value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), 250));

const unwrap = <T,>(res: { data: { data: T } }): T => res.data.data;

async function read<T>(path: string, fixture: () => T): Promise<T> {
  if (useMock) return delay(fixture());
  return unwrap<T>(await api.get(path));
}

async function write<T>(
  method: 'post' | 'patch',
  path: string,
  body: unknown,
  fixture: () => T,
): Promise<T> {
  if (useMock) return delay(fixture());
  return unwrap<T>(await api[method]<{ data: T }>(path, body));
}

export type ListingInput = Omit<
  Listing,
  'id' | 'status' | 'rejectionReason' | 'rating' | 'reviewCount' | 'promotedUntil' | 'createdAt'
>;
export type EventInput = Omit<BusinessEvent, 'id' | 'status' | 'views' | 'createdAt'> & {
  status: BusinessEvent['status'];
};
export type JobInput = Omit<
  Job,
  'id' | 'status' | 'creatorId' | 'creatorName' | 'deliverableUrl' | 'applicationCount' | 'createdAt'
>;

export const businessService = {
  getSummary: () => read<DashboardSummary>('/business/summary', () => mock.mockSummary),

  getProfile: () => read<BusinessProfile>('/business/profile', () => mock.mockProfile),
  updateProfile: (input: Omit<BusinessProfile, 'id'>) =>
    write<BusinessProfile>('patch', '/business/profile', input, () => ({
      ...mock.mockProfile,
      ...input,
    })),

  listListings: () => read<Listing[]>('/business/places', () => mock.mockListings),
  getListing: (id: ID) =>
    read<Listing>(`/business/places/${id}`, () => {
      const listing = mock.mockListings.find((l) => l.id === id);
      if (!listing) throw new Error('Listing not found');
      return listing;
    }),
  createListing: (input: ListingInput) =>
    write<Listing>('post', '/business/places', input, () => ({
      ...input,
      id: `mock-${Date.now()}`,
      status: 'pending',
      rejectionReason: null,
      rating: 0,
      reviewCount: 0,
      promotedUntil: null,
      createdAt: new Date().toISOString(),
    })),
  getListingAnalytics: (id: ID) =>
    read<ListingAnalytics>(`/business/places/${id}/analytics`, () => mock.mockListingAnalytics(id)),
  promoteListing: (id: ID, days: number) =>
    write<Promotion>('post', `/business/places/${id}/promotions`, { days }, () => ({
      id: `mock-${Date.now()}`,
      listingId: id,
      listingName: mock.mockListings.find((l) => l.id === id)?.name ?? '',
      days,
      amount: days * 15_000,
      startsAt: new Date().toISOString(),
      endsAt: new Date(Date.now() + days * 86_400_000).toISOString(),
      status: 'scheduled',
      impressions: 0,
      profileViews: 0,
    })),

  listEvents: () => read<BusinessEvent[]>('/business/events', () => mock.mockEvents),
  getEvent: (id: ID) =>
    read<BusinessEvent>(`/business/events/${id}`, () => {
      const event = mock.mockEvents.find((e) => e.id === id);
      if (!event) throw new Error('Event not found');
      return event;
    }),
  createEvent: (input: EventInput) =>
    write<BusinessEvent>('post', '/business/events', input, () => ({
      ...input,
      id: `mock-${Date.now()}`,
      views: 0,
      createdAt: new Date().toISOString(),
    })),

  listJobs: () => read<Job[]>('/business/jobs', () => mock.mockJobs),
  getJob: (id: ID) =>
    read<Job>(`/business/jobs/${id}`, () => {
      const job = mock.mockJobs.find((j) => j.id === id);
      if (!job) throw new Error('Job not found');
      return job;
    }),
  createJob: (input: JobInput) =>
    write<Job>('post', '/business/jobs', input, () => ({
      ...input,
      id: `mock-${Date.now()}`,
      status: 'open',
      creatorId: null,
      creatorName: null,
      deliverableUrl: null,
      applicationCount: 0,
      createdAt: new Date().toISOString(),
    })),
  listApplications: (jobId: ID) =>
    read<JobApplication[]>(`/business/jobs/${jobId}/applications`, () =>
      mock.mockApplications.filter((a) => a.jobId === jobId),
    ),
  acceptApplication: (jobId: ID, applicationId: ID) =>
    write<Job>('post', `/business/jobs/${jobId}/applications/${applicationId}/accept`, {}, () => {
      const job = mock.mockJobs.find((j) => j.id === jobId);
      const application = mock.mockApplications.find((a) => a.id === applicationId);
      if (!job || !application) throw new Error('Not found');
      return {
        ...job,
        status: 'in_progress',
        creatorId: application.creatorId,
        creatorName: application.creatorName,
      };
    }),
  completeJob: (jobId: ID) =>
    write<Job>('post', `/business/jobs/${jobId}/complete`, {}, () => {
      const job = mock.mockJobs.find((j) => j.id === jobId);
      if (!job) throw new Error('Job not found');
      return { ...job, status: 'completed' };
    }),

  listPromotions: () => read<Promotion[]>('/business/promotions', () => mock.mockPromotions),
  listPosts: () => read<BusinessPost[]>('/business/posts', () => mock.mockPosts),
  listPayments: () => read<Payment[]>('/business/payments', () => mock.mockPayments),
};
