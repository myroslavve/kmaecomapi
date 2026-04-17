import type { Request, Response } from 'express';

import { UserRole } from '../generated/prisma/enums';
import { BadRequestError, NotFoundError } from '../errors';
import type { AuthUser } from '../types/auth';
import type {
  CreateOrderDto,
  UpdateOrderStatusDto,
} from '../schemas/orders.schema';
import * as OrdersService from '../services/ordersService';

type RequestWithUser = Request & { user?: AuthUser };

type OrderIdParams = {
  id: string;
};

const getUserFromRequest = (req: RequestWithUser) => {
  if (req.user === undefined) {
    throw new Error('Unauthorized');
  }

  return req.user;
};

export const getOrdersList = async (req: RequestWithUser, res: Response) => {
  const user = getUserFromRequest(req);
  const orders = await OrdersService.getOrdersList(user.id, user.role);
  return res.json({ data: orders });
};

export const getOrderById = async (
  req: RequestWithUser & Request<OrderIdParams>,
  res: Response,
) => {
  const user = getUserFromRequest(req);

  try {
    const order = await OrdersService.getOrderById(req.params.id);

    if (order === null) {
      return res.status(404).json({ error: 'Order not found' });
    }

    OrdersService.assertCanViewOrder(user.id, user.role, order.userId);

    return res.json({ data: order });
  } catch (error) {
    if (error instanceof BadRequestError) {
      const statusCode = user.role === UserRole.ADMIN ? 400 : 403;
      return res.status(statusCode).json({ error: error.message });
    }

    throw error;
  }
};

export const createOrder = async (
  req: RequestWithUser & Request<{}, {}, CreateOrderDto>,
  res: Response,
) => {
  const user = getUserFromRequest(req);

  try {
    const order = await OrdersService.createOrder(user.id, req.body);
    return res.status(201).json({ data: order });
  } catch (error) {
    if (error instanceof NotFoundError) {
      return res.status(404).json({ error: error.message });
    }

    if (error instanceof BadRequestError) {
      return res.status(400).json({ error: error.message });
    }

    throw error;
  }
};

export const updateOrderStatus = async (
  req: Request<OrderIdParams, {}, UpdateOrderStatusDto>,
  res: Response,
) => {
  try {
    const order = await OrdersService.updateOrderStatus(
      req.params.id,
      req.body.status,
    );

    if (order === null) {
      return res.status(404).json({ error: 'Order not found' });
    }

    return res.json({ data: order });
  } catch (error) {
    if (error instanceof NotFoundError) {
      return res.status(404).json({ error: error.message });
    }

    if (error instanceof BadRequestError) {
      return res.status(400).json({ error: error.message });
    }

    throw error;
  }
};
