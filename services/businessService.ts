// Business-side data access. Every call goes to the Vybout backend; the envelope is
// unwrapped in lib/apiClient.ts, so each method returns the payload directly.
import api from '@/lib/apiClient';
import type {
  Analytics,
  Attendee,
  Business,
  BusinessEvent,
  Campaign,
  CampaignApplication,
  Deliverable,
  EventStatus,
  Location,
  Member,
  MemberRole,
  MyBusiness,
  PaymentVerification,
  FundResult,
  TicketType,
  VerificationRequest,
  Wallet,
} from '@/lib/api/types';

const b = (businessId: string) => `/businesses/${businessId}`;

export type BusinessInput = { name: string; category: string; description?: string };
export type BusinessUpdate = Partial<{
  name: string;
  category: string;
  description: string;
  website: string;
  phone: string;
  logoUrl: string;
  coverUrl: string;
}>;
export type LocationInput = {
  name: string;
  category: string;
  address: string;
  city?: string;
  lat: number;
  lng: number;
  openingHours: string;
  phone?: string;
};
export type EventInput = {
  title: string;
  type: string;
  startsAt: string;
  venueName: string;
  venueAddress: string;
  lat: number;
  lng: number;
  locationId?: string;
  description?: string;
  ticketUrl?: string;
};
export type CampaignInput = {
  businessId: string;
  title: string;
  description: string;
  deliverables: string;
  budgetKobo: number;
  deadline: string;
};

export const businessService = {
  // Businesses
  listMine: () => api.get<MyBusiness[]>('/businesses/mine').then((r) => r.data),
  create: (input: BusinessInput) => api.post<Business>('/businesses', input).then((r) => r.data),
  get: (id: string) => api.get<Business>(b(id)).then((r) => r.data),
  update: (id: string, input: BusinessUpdate) => api.patch<Business>(b(id), input).then((r) => r.data),

  // Verification
  submitVerification: (id: string, input: { legalName: string; registrationNo?: string; documentUrl?: string }) =>
    api.post<VerificationRequest>(`${b(id)}/verification`, input).then((r) => r.data),
  verificationHistory: (id: string) =>
    api.get<VerificationRequest[]>(`${b(id)}/verification`).then((r) => r.data),

  // Locations
  listLocations: (id: string) => api.get<Location[]>(`${b(id)}/locations`).then((r) => r.data),
  createLocation: (id: string, input: LocationInput) =>
    api.post<Location>(`${b(id)}/locations`, input).then((r) => r.data),
  updateLocation: (id: string, locationId: string, input: Partial<LocationInput>) =>
    api.patch<Location>(`${b(id)}/locations/${locationId}`, input).then((r) => r.data),

  // Events
  listEvents: (id: string) => api.get<BusinessEvent[]>(`${b(id)}/events`).then((r) => r.data),
  createEvent: (id: string, input: EventInput) =>
    api.post<BusinessEvent>(`${b(id)}/events`, input).then((r) => r.data),
  setEventStatus: (id: string, eventId: string, status: EventStatus) =>
    api.patch<BusinessEvent>(`${b(id)}/events/${eventId}/status`, { status }).then((r) => r.data),
  addTicketType: (id: string, eventId: string, input: { name: string; priceKobo: number; quantity: number }) =>
    api.post<TicketType>(`${b(id)}/events/${eventId}/ticket-types`, input).then((r) => r.data),
  attendees: (id: string, eventId: string) =>
    api.get<Attendee[]>(`${b(id)}/events/${eventId}/attendees`).then((r) => r.data),

  // Members
  listMembers: (id: string) => api.get<Member[]>(`${b(id)}/members`).then((r) => r.data),
  addMember: (id: string, input: { email: string; role: Exclude<MemberRole, 'OWNER'> }) =>
    api.post<Member>(`${b(id)}/members`, input).then((r) => r.data),
  removeMember: (id: string, userId: string) => api.delete(`${b(id)}/members/${userId}`).then(() => undefined),

  // Analytics and wallet
  getAnalytics: (id: string) => api.get<Analytics>(`${b(id)}/analytics`).then((r) => r.data),
  getWallet: (id: string) => api.get<Wallet>(`${b(id)}/wallet`).then((r) => r.data),
  fundWallet: (id: string, amountKobo: number) =>
    api.post<FundResult>(`${b(id)}/wallet/fund`, { amountKobo }).then((r) => r.data),
  verifyPayment: (reference: string) =>
    api.get<PaymentVerification>(`/payments/${encodeURIComponent(reference)}/verify`).then((r) => r.data),

  // Campaigns (creator jobs)
  listCampaigns: (businessId: string) =>
    api.get<Campaign[]>(`/campaigns/business/${businessId}`).then((r) => r.data),
  getCampaign: (campaignId: string) => api.get<Campaign>(`/campaigns/${campaignId}`).then((r) => r.data),
  createCampaign: (input: CampaignInput) => api.post<Campaign>('/campaigns', input).then((r) => r.data),
  listApplications: (campaignId: string) =>
    api.get<CampaignApplication[]>(`/campaigns/${campaignId}/applications`).then((r) => r.data),
  hireCreator: (campaignId: string, applicationId: string) =>
    api.post<Campaign>(`/campaigns/${campaignId}/hire`, { applicationId }).then((r) => r.data),
  listDeliverables: (campaignId: string) =>
    api.get<Deliverable[]>(`/campaigns/${campaignId}/deliverables`).then((r) => r.data),
  reviewDeliverable: (
    campaignId: string,
    deliverableId: string,
    input: { decision: 'APPROVE' | 'REVISE'; feedback?: string },
  ) =>
    api
      .post<Deliverable>(`/campaigns/${campaignId}/deliverables/${deliverableId}/review`, input)
      .then((r) => r.data),
};
