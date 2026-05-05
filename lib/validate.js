import { z } from 'zod';

/**
 * Creates a validation middleware that checks the request body against a Zod schema.
 * @param {z.ZodObject<any, any>} schema - The Zod schema to validate against.
 * @returns {function(object): {valid: boolean, errors: string[] | null, data: object | null}}
 */
export function validateBody(schema) {
  return (body) => {
    try {
      const parsedData = schema.parse(body);
      return {
        valid: true,
        errors: null,
        data: parsedData,
      };
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessages = error.errors.map((e) => `${e.path.join('.')} - ${e.message}`);
        return {
          valid: false,
          errors: errorMessages,
          data: null,
        };
      }
      // Handle unexpected errors
      return {
        valid: false,
        errors: ['An unexpected validation error occurred.'],
        data: null,
      };
    }
  };
}

// Define reusable schemas
export const RegisterSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['agent', 'admin']).optional(),
});

export const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const LeadSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number format'),
  email: z.string().email('Invalid email address'),
  propertyInterest: z.string().min(3, 'Property interest is required'),
  budget: z.number().positive('Budget must be a positive number'),
  status: z.enum(['New', 'Contacted', 'In Progress', 'Closed', 'Lost']).optional(),
  followUpDate: z.string().datetime().optional().nullable(),
});

export const AssignSchema = z.object({
  agentId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid agent ID'),
});

export const ActivitySchema = z.object({
  type: z.string(),
  description: z.string(),
});