import * as yup from 'yup';
import { LISTING_CATEGORIES } from '@/types/business';

export const listingSchema = yup.object({
  name: yup.string().trim().required('Name is required').max(80, 'Keep the name under 80 characters'),
  category: yup
    .string()
    .oneOf([...LISTING_CATEGORIES], 'Choose a category')
    .required('Choose a category'),
  description: yup.string().trim().required('Description is required').max(500, 'Keep it under 500 characters'),
  address: yup.string().trim().required('Address is required'),
  openingHours: yup.string().trim().required('Opening hours are required'),
  phone: yup.string().trim().required('Phone number is required'),
});

export type ListingFormData = yup.InferType<typeof listingSchema>;
