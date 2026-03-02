import { z } from 'zod';

/** UUID validation schema */
export const uuidSchema = z.string().uuid('Must be a valid UUID');

/** Pagination schema shared across list tools */
export const paginationSchema = z.object({
  page: z.number().int().positive().optional().describe('Page number (starts at 1)'),
  per_page: z
    .number()
    .int()
    .positive()
    .max(100)
    .optional()
    .describe('Items per page (max 100, default 15)'),
});

/** Sort schema */
export const sortSchema = z.object({
  order: z
    .string()
    .optional()
    .describe('Field to sort by. Prefix with - for descending (e.g., -created_at)'),
});

/** Search schema */
export const searchSchema = z.object({
  search: z.string().optional().describe('Full-text search query'),
});

/** Include schema for extra fields */
export const includeSchema = z.object({
  include: z
    .string()
    .optional()
    .describe('Comma-separated list of extra fields to include (e.g., "channel,tags")'),
});

/** Combined list query schema */
export const listQuerySchema = paginationSchema.merge(sortSchema).merge(searchSchema).merge(includeSchema);

/** Temporal filter helpers (as strings following API syntax) */
export const temporalFilterSchema = z
  .string()
  .optional()
  .describe(
    'Temporal filter using API syntax: lt(value), gt(value), between(val1,val2), in(val1,val2)',
  );

/** Address schema for organizations */
export const addressSchema = z.object({
  type: z.string().optional().describe('Address type (e.g., "billing", "shipping")'),
  country_code: z.string().optional().describe('ISO country code (e.g., "BR")'),
  country: z.string().optional().describe('Country name'),
  postal_code: z.string().optional().describe('Postal/ZIP code'),
  state: z.string().optional().describe('State or province'),
  city: z.string().optional().describe('City'),
  street: z.string().optional().describe('Street address'),
  number: z.string().optional().describe('Street number'),
  neighborhood: z.string().optional().describe('Neighborhood or district'),
  complement: z.string().optional().describe('Address complement (apt, suite, etc.)'),
});
