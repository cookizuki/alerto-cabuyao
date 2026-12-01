import { z } from 'zod';

export const signInSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
});

export const signUpSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Enter your full name.')
    .max(80, 'Name is too long.'),
  email: z.string().trim().email('Enter a valid email address.'),
  phone: z
    .string()
    .trim()
    .regex(/^(\+63|0)9[0-9]{9}$/, 'Use a PH mobile number like 09171234567.')
    .or(z.literal('')),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(72),
});
