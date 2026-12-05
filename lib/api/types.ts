// Response shapes for the Vybout backend, as this app consumes them.
// Defined locally on purpose: this app does not import types from other apps.

export type MemberRole = 'OWNER' | 'ADMIN' | 'STAFF';
export type VerificationStatus = 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED';

export type AuthUser = { id: string; email: string; roles: string[] };
export type AuthResult = { accessToken: string; user: AuthUser };

export type MeResponse = {
  id: string;
  email: string;
  roles: string[];
  profile: { displayName: string | null; username: string | null } | null;
};

export type Business = {
  id: string;
  name: string;
  description: string | null;
  category: string;
  website: string | null;
  phone: string | null;
  logoUrl: string | null;
  coverUrl: string | null;
  verification: VerificationStatus;
  createdAt: string;
};

export type MyBusiness = Business & { myRole: MemberRole };

export type VerificationRequest = {
  id: string;
  status: VerificationStatus;
  legalName: string;
  registrationNo: string | null;
  documentUrl: string | null;
  submittedAt: string;
  reviewedAt: string | null;
  notes: string | null;
};

export type Location = {
  id: string;
  businessId: string;
  name: string;
  category: string;
  address: string;
  city: string | null;
  lat: number;
  lng: number;
  openingHours: string;
  phone: string | null;
  photos: string[];
  status: 'PUBLISHED' | 'HIDDEN' | 'REMOVED';
  ratingSum: number;
  reviewCount: number;
  createdAt: string;
};

export type TicketType = {
  id: string;
  name: string;
  priceKobo: number;
  quantity: number;
  sold: number;
  remaining: number;
  active: boolean;
};

export type EventStatus = 'DRAFT' | 'PUBLISHED' | 'CANCELLED' | 'REMOVED';

export type BusinessEvent = {
  id: string;
  title: string;
  description: string | null;
  type: string;
  dateTime: string;
  venueName: string;
  venueAddress: string;
  lat: number;
  lng: number;
  ticketUrl: string | null;
  coverUrl: string | null;
  status: EventStatus;
  locationId: string | null;
  ticketTypes: TicketType[];
};

export type Attendee = {
  id: string;
  code: string;
  status: 'VALID' | 'USED' | 'CANCELLED';
  ticketType: string;
  attendee: string; // display name, or email when no display name is set
  issuedAt: string;
};

export type CampaignStatus = 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'DISPUTED';

// Shape from campaigns.service.ts toDto (list and detail). No escrow or hired-creator fields.
export type Campaign = {
  id: string;
  title: string;
  description: string;
  deliverables: string;
  budgetKobo: number;
  deadline: string;
  status: CampaignStatus;
  createdAt: string;
  business?: { id: string; name: string; verified: boolean };
};

export type CampaignApplication = {
  id: string;
  status: 'APPLIED' | 'HIRED' | 'REJECTED' | 'WITHDRAWN';
  message: string;
  creator: { id: string; displayName: string | null; username: string | null };
  appliedAt: string;
};

export type Deliverable = {
  id: string;
  mediaUrl: string;
  caption: string | null;
  status: 'SUBMITTED' | 'REVISION_REQUESTED' | 'APPROVED';
  feedback: string | null;
  createdAt: string;
};

export type WalletTransaction = {
  id: string;
  direction: 'CREDIT' | 'DEBIT';
  amountKobo: number;
  description: string;
  reference: string | null;
  createdAt: string;
};

export type Wallet = { balanceKobo: number; transactions: WalletTransaction[] };

export type FundResult = { reference: string; status: string; authorizationUrl: string };

export type PaymentVerification = { reference: string; status: string; [key: string]: unknown };

export type Analytics = {
  locations: number;
  posts: number;
  reviews: { count: number; averageRating: number };
  events: number;
  tickets: { sold: number; revenueKobo: number };
  reservations: Record<string, number>;
  campaigns: { active: number; completed: number; completedSpendKobo: number };
  walletBalanceKobo: number;
};

export type Member = {
  userId: string;
  email: string;
  displayName: string | null;
  role: MemberRole;
};

export type AppNotification = {
  id: string;
  type: string;
  title: string;
  body: string;
  data: unknown;
  read: boolean;
  createdAt: string;
};
