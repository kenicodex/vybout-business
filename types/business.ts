// Domain types for the Vybout business dashboard (PRD Phase 1–2).

export type ID = string;

export type BusinessProfile = {
  id: ID;
  name: string;
  email: string;
  phone: string;
  address: string;
  category: ListingCategory;
};

export const LISTING_CATEGORIES = [
  'Restaurants',
  'Lounges',
  'Bars',
  'Hotels',
  'Beaches',
  'Clubs',
  'Event centers',
  'Game centers',
  'Cafes',
  'Tourist attractions',
] as const;
export type ListingCategory = (typeof LISTING_CATEGORIES)[number];

export type ListingStatus = 'pending' | 'approved' | 'rejected';

export type Listing = {
  id: ID;
  name: string;
  category: ListingCategory;
  description: string;
  address: string;
  openingHours: string;
  phone: string;
  status: ListingStatus;
  rejectionReason: string | null;
  rating: number;
  reviewCount: number;
  promotedUntil: string | null;
  createdAt: string;
};

export type ListingAnalytics = {
  listingId: ID;
  profileViews: number;
  visitPosts: number;
  averageRating: number;
  reviewCount: number;
  upcomingEvents: number;
  profileViewsSeries: { day: string; views: number }[];
};

export const EVENT_TYPES = [
  'Parties',
  'Concerts',
  'Game nights',
  'Festivals',
  'Networking events',
  'Comedy shows',
] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export type EventStatus = 'draft' | 'scheduled' | 'completed' | 'cancelled';

export type BusinessEvent = {
  id: ID;
  title: string;
  type: EventType;
  description: string;
  listingId: ID | null;
  venueName: string;
  venueAddress: string;
  startsAt: string;
  ticketUrl: string;
  status: EventStatus;
  views: number;
  createdAt: string;
};

export type JobStatus = 'open' | 'in_progress' | 'delivered' | 'completed' | 'cancelled';

export type Job = {
  id: ID;
  title: string;
  brief: string;
  deliverables: string;
  listingId: ID | null;
  location: string;
  budget: number;
  deadline: string;
  status: JobStatus;
  creatorId: ID | null;
  creatorName: string | null;
  deliverableUrl: string | null;
  applicationCount: number;
  createdAt: string;
};

export type ApplicationStatus = 'applied' | 'accepted' | 'rejected';

export type JobApplication = {
  id: ID;
  jobId: ID;
  creatorId: ID;
  creatorName: string;
  portfolioUrl: string;
  message: string;
  status: ApplicationStatus;
  createdAt: string;
};

export type PromotionStatus = 'scheduled' | 'active' | 'ended';

export type Promotion = {
  id: ID;
  listingId: ID;
  listingName: string;
  days: number;
  amount: number;
  startsAt: string;
  endsAt: string;
  status: PromotionStatus;
  impressions: number;
  profileViews: number;
};

export type BusinessPost = {
  id: ID;
  body: string;
  listingId: ID;
  listingName: string;
  authorName: string;
  likeCount: number;
  commentCount: number;
  saveCount: number;
  createdAt: string;
};

export type PaymentType = 'promotion' | 'job_commission' | 'ticket_fee';

export type Payment = {
  id: ID;
  type: PaymentType;
  description: string;
  amount: number;
  createdAt: string;
};

export type DashboardSummary = {
  profileViews: number;
  postReach: number;
  eventViews: number;
  activePromotions: number;
  openJobs: number;
  pendingApplications: number;
  profileViewsSeries: { day: string; views: number }[];
};
