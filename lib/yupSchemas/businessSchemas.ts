import * as yup from 'yup';
import { EVENT_TYPES, LISTING_CATEGORIES } from '@/types/business';

// Form validation only. The backend re-validates every field and owns all money rules.

export const businessSchema = yup.object({
  name: yup.string().trim().required('Business name is required').max(120, 'Keep the name under 120 characters'),
  category: yup.string().oneOf([...LISTING_CATEGORIES], 'Choose a category').required('Choose a category'),
  description: yup.string().trim().max(2000, 'Keep it under 2000 characters').default(''),
});
export type BusinessFormData = yup.InferType<typeof businessSchema>;

export const verificationSchema = yup.object({
  legalName: yup.string().trim().required('Legal name is required').max(200),
  registrationNo: yup.string().trim().max(100).default(''),
  documentUrl: yup.string().trim().url('Enter a valid URL').max(500).default(''),
});
export type VerificationFormData = yup.InferType<typeof verificationSchema>;

export const locationSchema = yup.object({
  name: yup.string().trim().required('Name is required').max(120),
  category: yup.string().oneOf([...LISTING_CATEGORIES], 'Choose a category').required('Choose a category'),
  address: yup.string().trim().required('Address is required').max(300),
  city: yup.string().trim().max(100).default(''),
  lat: yup.number().typeError('Enter a latitude').min(-90).max(90).required('Latitude is required'),
  lng: yup.number().typeError('Enter a longitude').min(-180).max(180).required('Longitude is required'),
  openingHours: yup.string().trim().required('Opening hours are required').max(200),
  phone: yup.string().trim().max(40).default(''),
});
export type LocationFormData = yup.InferType<typeof locationSchema>;

export const eventSchema = yup.object({
  title: yup.string().trim().required('Event title is required').max(150),
  type: yup.string().oneOf([...EVENT_TYPES], 'Choose an event type').required('Choose an event type'),
  description: yup.string().trim().max(3000).default(''),
  locationId: yup.string().required('Choose the venue location'),
  startsAt: yup.string().required('Start date and time are required'),
  ticketUrl: yup.string().trim().url('Enter a valid URL').max(500).default(''),
});
export type EventFormData = yup.InferType<typeof eventSchema>;

export const campaignSchema = yup.object({
  title: yup.string().trim().required('Title is required').max(150),
  description: yup.string().trim().required('Description is required').max(5000),
  deliverables: yup.string().trim().required('Describe the deliverables').max(2000),
  budgetNaira: yup
    .number()
    .typeError('Enter an amount')
    .positive('Budget must be more than zero')
    .required('Budget is required'),
  deadline: yup.string().required('Deadline is required'),
});
export type CampaignFormData = yup.InferType<typeof campaignSchema>;
