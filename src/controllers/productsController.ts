import type { Request, Response } from 'express';

import { NotFoundError } from '../errors';
import { UserRole } from '../generated/prisma/enums';
import type {
  CreateProductDto,
  UpdateProductDto,
} from '../schemas/products.schema';
import type { AuthUser } from '../types/auth';
import * as ProductsService from '../services/productsService';

type ProductIdParams = {
  id: string;
};

type RequestWithUser = Request & { user?: AuthUser };

export const getProductsList = async (req: RequestWithUser, res: Response) => {
  const isAdmin = req.user?.role === UserRole.ADMIN;
  const products = await ProductsService.getProductsList(isAdmin);
  return res.json({ data: products });
};

export const getProductById = async (
  req: RequestWithUser & Request<ProductIdParams>,
  res: Response,
) => {
  const isAdmin = req.user?.role === UserRole.ADMIN;
  const product = await ProductsService.getProductById(req.params.id, isAdmin);

  if (product === null) {
    return res.status(404).json({ error: 'Product not found' });
  }

  return res.json({ data: product });
};

export const createProduct = async (
  req: Request<{}, {}, CreateProductDto>,
  res: Response,
) => {
  const product = await ProductsService.createProduct(req.body);
  return res.status(201).json({ data: product });
};

export const updateProduct = async (
  req: Request<ProductIdParams, {}, UpdateProductDto>,
  res: Response,
) => {
  try {
    const product = await ProductsService.updateProduct(
      req.params.id,
      req.body,
    );
    return res.json({ data: product });
  } catch (error) {
    if (error instanceof NotFoundError) {
      return res.status(404).json({ error: error.message });
    }

    throw error;
  }
};

export const deleteProduct = async (
  req: Request<ProductIdParams>,
  res: Response,
) => {
  try {
    const product = await ProductsService.deleteProduct(req.params.id);

    return res.json({
      data: {
        message: 'Product deactivated successfully',
        product,
      },
    });
  } catch (error) {
    if (error instanceof NotFoundError) {
      return res.status(404).json({ error: error.message });
    }

    throw error;
  }
};
