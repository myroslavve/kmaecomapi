import { z } from 'zod';

export const updateCurrentUserSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Name is required')
      .max(50, 'Name must not exceed 50 characters')
      .optional(),
  })
  .refine(
    (value) => Object.keys(value).length > 0,
    'At least one field must be provided',
  );

export type UpdateCurrentUserDto = z.infer<typeof updateCurrentUserSchema>;
