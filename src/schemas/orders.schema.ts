import { z } from 'zod';

import { OrderStatus } from '../generated/prisma/enums';

export const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1, 'Product id is required'),
        quantity: z
          .number()
          .int('Quantity must be an integer')
          .min(1, 'Quantity must be at least 1'),
      }),
    )
    .min(1, 'At least one order item is required'),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(OrderStatus),
});

export type CreateOrderDto = z.infer<typeof createOrderSchema>;
export type UpdateOrderStatusDto = z.infer<typeof updateOrderStatusSchema>;
