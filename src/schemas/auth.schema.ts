import { z } from 'zod';

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .max(50, 'Name must not exceed 50 characters'),
  email: z.email('Email must be valid').trim().toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
});

export const loginSchema = z.object({
  email: z.email('Email must be valid').trim().toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
});

export const requestPasswordResetSchema = z.object({
  email: z.email('Email must be valid').trim().toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
});

export type RegisterDto = z.infer<typeof registerSchema>;
export type LoginDto = z.infer<typeof loginSchema>;
export type RequestPasswordResetDto = z.infer<
  typeof requestPasswordResetSchema
>;
export type ResetPasswordDto = z.infer<typeof resetPasswordSchema>;
