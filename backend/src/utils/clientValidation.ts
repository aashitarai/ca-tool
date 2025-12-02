import { z } from 'zod';

// Contact Person Schema
const contactPersonSchema = z.object({
  name: z.string().min(2, 'Contact person name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  designation: z.string().optional(),
});

// Address Schema
const addressSchema = z.object({
  line1: z.string().min(2, 'Address line 1 is required'),
  line2: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  pincode: z.string().min(6, 'Pincode must be at least 6 digits'),
  country: z.string().default('India'),
});

// Registrations Schema
const registrationsSchema = z.object({
  pan: z.string().length(10, 'PAN must be 10 characters').optional(),
  gstin: z.string().length(15, 'GSTIN must be 15 characters').optional(),
  tan: z.string().length(10, 'TAN must be 10 characters').optional(),
  cin: z.string().optional(),
  udyam: z.string().optional(),
});

// DSC Schema
const dscSchema = z.object({
  name: z.string().min(2, 'DSC name is required'),
  expiryDate: z.string().or(z.date()),
  status: z.enum(['active', 'expired', 'expiring-soon']).optional(),
});

// License Schema
const licenseSchema = z.object({
  type: z.string().min(2, 'License type is required'),
  licenseNumber: z.string().min(2, 'License number is required'),
  issuedDate: z.string().or(z.date()),
  expiryDate: z.string().or(z.date()),
  authority: z.string().min(2, 'Issuing authority is required'),
  status: z.enum(['active', 'expired', 'expiring-soon']).optional(),
});

// Portal Schema
const portalSchema = z.object({
  name: z.string().min(2, 'Portal name is required'),
  username: z.string().min(2, 'Username is required'),
  password: z.string().min(4, 'Password is required'),
  url: z.string().url('Invalid URL').optional(),
  notes: z.string().optional(),
});

// Agreement Schema
const agreementSchema = z.object({
  service: z.string().min(2, 'Service name is required'),
  startDate: z.string().or(z.date()),
  endDate: z.string().or(z.date()).optional(),
  amount: z.number().min(0, 'Amount must be positive'),
  terms: z.string().optional(),
});

// Rate Card Schema
const rateCardSchema = z.object({
  service: z.string().min(2, 'Service name is required'),
  rate: z.number().min(0, 'Rate must be positive'),
  billingType: z.enum(['hourly', 'fixed', 'monthly']),
});

// Main Create Client Schema
export const createClientSchema = z.object({
  companyName: z.string().min(2, 'Company name must be at least 2 characters'),
  businessType: z.enum([
    'proprietorship',
    'partnership',
    'llp',
    'private-limited',
    'public-limited',
  ]),
  contactPerson: contactPersonSchema,
  address: addressSchema,
  registrations: registrationsSchema.optional(),
  groupId: z.string().optional(),
  status: z.enum(['active', 'inactive', 'prospect']).default('active'),
  rating: z.number().min(1).max(5).optional(),
});

// Update Client Schema (all fields optional except id)
export const updateClientSchema = z.object({
  companyName: z.string().min(2, 'Company name must be at least 2 characters').optional(),
  businessType: z
    .enum(['proprietorship', 'partnership', 'llp', 'private-limited', 'public-limited'])
    .optional(),
  contactPerson: contactPersonSchema.partial().optional(),
  address: addressSchema.partial().optional(),
  registrations: registrationsSchema.partial().optional(),
  groupId: z.string().optional(),
  status: z.enum(['active', 'inactive', 'prospect']).optional(),
  rating: z.number().min(1).max(5).optional(),
});

// Add DSC Schema
export const addDSCSchema = z.object({
  clientId: z.string().min(1, 'Client ID is required'),
  dsc: dscSchema,
});

// Update DSC Schema
export const updateDSCSchema = z.object({
  clientId: z.string().min(1, 'Client ID is required'),
  dscId: z.string().min(1, 'DSC ID is required'),
  dsc: dscSchema.partial(),
});

// Add License Schema
export const addLicenseSchema = z.object({
  clientId: z.string().min(1, 'Client ID is required'),
  license: licenseSchema,
});

// Update License Schema
export const updateLicenseSchema = z.object({
  clientId: z.string().min(1, 'Client ID is required'),
  licenseId: z.string().min(1, 'License ID is required'),
  license: licenseSchema.partial(),
});

// Add Portal Schema
export const addPortalSchema = z.object({
  clientId: z.string().min(1, 'Client ID is required'),
  portal: portalSchema,
});

// Update Portal Schema
export const updatePortalSchema = z.object({
  clientId: z.string().min(1, 'Client ID is required'),
  portalId: z.string().min(1, 'Portal ID is required'),
  portal: portalSchema.partial(),
});

// Add Agreement Schema
export const addAgreementSchema = z.object({
  clientId: z.string().min(1, 'Client ID is required'),
  agreement: agreementSchema,
});

// Add Rate Card Schema
export const addRateCardSchema = z.object({
  clientId: z.string().min(1, 'Client ID is required'),
  rateCard: rateCardSchema,
});

// Search/Filter Schema
export const clientFilterSchema = z.object({
  status: z.enum(['active', 'inactive', 'prospect', 'all']).optional(),
  businessType: z
    .enum(['proprietorship', 'partnership', 'llp', 'private-limited', 'public-limited', 'all'])
    .optional(),
  search: z.string().optional(),
  page: z.string().optional(),
  limit: z.string().optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

// Validation helper function
export const validateClientData = (schema: z.ZodSchema, data: any) => {
  try {
    return {
      success: true,
      data: schema.parse(data),
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        errors: error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        })),
      };
    }
    return {
      success: false,
      errors: [{ field: 'unknown', message: 'Validation failed' }],
    };
  }
};
