import { z } from 'zod';

export const createProductSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .max(120, 'Title is too long'),
  description: z
    .string()
    .trim()
    .min(1, 'Description is required')
    .max(2000, 'Description is too long'),
  price: z.number().positive('Price must be greater than 0'),
  stock: z
    .number()
    .int('Stock must be an integer')
    .min(0, 'Stock must be at least 0'),
  isActive: z.boolean().optional(),
});

export const updateProductSchema = createProductSchema
  .partial()
  .refine(
    (value) => Object.keys(value).length > 0,
    'At least one field must be provided',
  );

export type CreateProductDto = z.infer<typeof createProductSchema>;
export type UpdateProductDto = z.infer<typeof updateProductSchema>;
