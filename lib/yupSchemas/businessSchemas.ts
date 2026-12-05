import * as yup from 'yup';
import { EVENT_TYPES, LISTING_CATEGORIES } from '@/types/business';

export const eventSchema = yup.object({
  title: yup.string().trim().required('Event title is required'),
  type: yup.string().oneOf([...EVENT_TYPES], 'Choose an event type').required('Choose an event type'),
  description: yup.string().trim().required('Description is required').max(500, 'Keep it under 500 characters'),
  listingId: yup.string().required('Choose the venue listing'),
  startsAt: yup.string().required('Start date and time are required'),
  ticketUrl: yup.string().trim().url('Enter a valid URL').default(''),
  status: yup.string().oneOf(['draft', 'scheduled'], 'Choose a status').required(),
});
export type EventFormData = yup.InferType<typeof eventSchema>;

export const jobSchema = yup.object({
  title: yup.string().trim().required('Job title is required'),
  brief: yup.string().trim().required('Brief is required').max(1000, 'Keep the brief under 1000 characters'),
  deliverables: yup.string().trim().required('Describe the deliverables'),
  listingId: yup.string().required('Choose the listing this is for'),
  location: yup.string().trim().required('Location is required'),
  budget: yup
    .number()
    .typeError('Enter an amount')
    .positive('Budget must be more than zero')
    .required('Budget is required'),
  deadline: yup.string().required('Deadline is required'),
});
export type JobFormData = yup.InferType<typeof jobSchema>;

export const promotionSchema = yup.object({
  days: yup
    .number()
    .typeError('Enter a number of days')
    .integer('Use whole days')
    .min(1, 'At least 1 day')
    .max(30, 'At most 30 days')
    .required('Enter a number of days'),
});
export type PromotionFormData = yup.InferType<typeof promotionSchema>;

export const profileSchema = yup.object({
  name: yup.string().trim().required('Business name is required'),
  email: yup.string().trim().email('Enter a valid email').required('Email is required'),
  phone: yup.string().trim().required('Phone number is required'),
  address: yup.string().trim().required('Address is required'),
  category: yup
    .string()
    .oneOf([...LISTING_CATEGORIES], 'Choose a category')
    .required('Choose a category'),
});
export type ProfileFormData = yup.InferType<typeof profileSchema>;
