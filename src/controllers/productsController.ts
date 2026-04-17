import type { Request, Response } from 'express';

import { BadRequestError, NotFoundError } from '../errors';
import type {
  CreateProductDto,
  UpdateProductDto,
} from '../schemas/products.schema';
import * as ProductsService from '../services/productsService';

type ProductIdParams = {
  id: string;
};

export const getProductsList = async (req: Request, res: Response) => {
  const products = await ProductsService.getProductsList();
  return res.json({ data: products });
};

export const getProductById = async (
  req: Request<ProductIdParams>,
  res: Response,
) => {
  const product = await ProductsService.getProductById(req.params.id);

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
    await ProductsService.deleteProduct(req.params.id);
    return res.status(204).send();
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
