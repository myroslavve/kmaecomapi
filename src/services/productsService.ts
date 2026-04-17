import prisma from '../lib/prisma';
import { BadRequestError, NotFoundError } from '../errors';
import type {
  CreateProductDto,
  UpdateProductDto,
} from '../schemas/products.schema';

export const getProductsList = async () => {
  return prisma.product.findMany({
    orderBy: { createdAt: 'desc' },
  });
};

export const getProductById = async (id: string) => {
  return prisma.product.findUnique({ where: { id } });
};

export const createProduct = async (payload: CreateProductDto) => {
  return prisma.product.create({
    data: {
      title: payload.title,
      description: payload.description,
      price: payload.price,
      stock: payload.stock,
      isActive: payload.isActive ?? true,
    },
  });
};

export const updateProduct = async (id: string, payload: UpdateProductDto) => {
  const exists = await prisma.product.findUnique({
    where: { id },
    select: { id: true },
  });
  if (exists === null) {
    throw new NotFoundError('Product not found');
  }

  return prisma.product.update({
    where: { id },
    data: payload,
  });
};

export const deleteProduct = async (id: string) => {
  const exists = await prisma.product.findUnique({
    where: { id },
    select: { id: true },
  });
  if (exists === null) {
    throw new NotFoundError('Product not found');
  }

  const linkedOrderItemsCount = await prisma.orderItem.count({
    where: { productId: id },
  });

  if (linkedOrderItemsCount > 0) {
    throw new BadRequestError(
      'Cannot delete product because it exists in order history',
    );
  }

  await prisma.product.delete({ where: { id } });
};
