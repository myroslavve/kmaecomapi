import prisma from '../lib/prisma';
import { NotFoundError } from '../errors';
import type {
  CreateProductDto,
  UpdateProductDto,
} from '../schemas/products.schema';

export const getProductsList = async (isAdmin: boolean) => {
  return prisma.product.findMany({
    where: isAdmin ? undefined : { isActive: true },
    orderBy: { createdAt: 'desc' },
  });
};

export const getProductById = async (id: string, isAdmin: boolean) => {
  return prisma.product.findFirst({
    where: {
      id,
      ...(isAdmin ? {} : { isActive: true }),
    },
  });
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

  const archivedProduct = await prisma.product.update({
    where: { id },
    data: {
      isActive: false,
      stock: 0,
    },
  });

  return archivedProduct;
};
