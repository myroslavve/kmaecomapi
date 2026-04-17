import prisma from '../lib/prisma';
import { BadRequestError, NotFoundError } from '../errors';
import type { Prisma } from '../generated/prisma/client';
import { OrderStatus, UserRole } from '../generated/prisma/enums';
import type { CreateOrderDto } from '../schemas/orders.schema';

const includeOrderDetails = {
  items: {
    include: {
      product: true,
    },
  },
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      avatarUrl: true,
    },
  },
};

const canTransition = (current: OrderStatus, next: OrderStatus) => {
  const allowed: Record<OrderStatus, OrderStatus[]> = {
    PENDING: ['PAID', 'CANCELLED'],
    PAID: ['SHIPPED', 'CANCELLED'],
    SHIPPED: ['DELIVERED'],
    DELIVERED: [],
    CANCELLED: [],
  };

  return allowed[current].includes(next);
};

export const getOrdersList = async (userId: string, role: UserRole) => {
  return prisma.order.findMany({
    where: role === UserRole.ADMIN ? undefined : { userId },
    include: includeOrderDetails,
    orderBy: { createdAt: 'desc' },
  });
};

export const getOrderById = async (orderId: string) => {
  return prisma.order.findUnique({
    where: { id: orderId },
    include: includeOrderDetails,
  });
};

export const createOrder = async (userId: string, payload: CreateOrderDto) => {
  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const requestedQuantities = new Map<string, number>();

    for (const item of payload.items) {
      requestedQuantities.set(
        item.productId,
        (requestedQuantities.get(item.productId) ?? 0) + item.quantity,
      );
    }

    const productIds = [...requestedQuantities.keys()];
    const products = await tx.product.findMany({
      where: {
        id: { in: productIds },
      },
    });

    if (products.length !== productIds.length) {
      throw new NotFoundError('Some products were not found');
    }

    let totalAmount = 0;

    for (const product of products) {
      const requestedQuantity = requestedQuantities.get(product.id) ?? 0;

      if (!product.isActive) {
        throw new BadRequestError(`Product ${product.title} is not active`);
      }

      if (requestedQuantity > product.stock) {
        throw new BadRequestError(
          `Insufficient stock for product ${product.title}`,
        );
      }

      totalAmount += requestedQuantity * product.price;
    }

    for (const product of products) {
      const requestedQuantity = requestedQuantities.get(product.id) ?? 0;

      const updated = await tx.product.updateMany({
        where: {
          id: product.id,
          stock: {
            gte: requestedQuantity,
          },
        },
        data: {
          stock: {
            decrement: requestedQuantity,
          },
        },
      });

      if (updated.count !== 1) {
        throw new BadRequestError(
          `Insufficient stock for product ${product.title}`,
        );
      }
    }

    const order = await tx.order.create({
      data: {
        userId,
        status: 'PENDING',
        totalAmount,
        items: {
          create: payload.items.map((item) => {
            const product = products.find(
              (candidate) => candidate.id === item.productId,
            );

            if (product === undefined) {
              throw new NotFoundError('Product not found');
            }

            return {
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: product.price,
            };
          }),
        },
      },
      include: includeOrderDetails,
    });

    return order;
  });
};

export const assertCanViewOrder = (
  userId: string,
  role: UserRole,
  orderUserId: string,
) => {
  if (role !== UserRole.ADMIN && orderUserId !== userId) {
    throw new BadRequestError('You can only view your own orders');
  }
};

export const updateOrderStatus = async (
  orderId: string,
  nextStatus: OrderStatus,
) => {
  const order = await prisma.order.findUnique({ where: { id: orderId } });

  if (order === null) {
    throw new NotFoundError('Order not found');
  }

  if (order.status === nextStatus) {
    return prisma.order.findUnique({
      where: { id: orderId },
      include: includeOrderDetails,
    });
  }

  if (!canTransition(order.status, nextStatus)) {
    throw new BadRequestError(
      `Invalid status transition from ${order.status} to ${nextStatus}`,
    );
  }

  return prisma.order.update({
    where: { id: orderId },
    data: { status: nextStatus },
    include: includeOrderDetails,
  });
};
