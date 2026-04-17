import bcrypt from 'bcrypt';

import prisma from '../src/lib/prisma';
import { UserRole, OrderStatus } from '../src/generated/prisma/enums';

async function main() {
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('SecurePassword123', 12);
  const adminPasswordHash = await bcrypt.hash('AdminPassword123', 12);

  const admin = await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'admin@example.com',
      passwordHash: adminPasswordHash,
      role: UserRole.ADMIN,
    },
  });

  const user = await prisma.user.create({
    data: {
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      passwordHash,
      role: UserRole.USER,
    },
  });

  const products = await prisma.product.createMany({
    data: [
      {
        title: 'Laptop Pro',
        description: 'High-performance laptop for professionals',
        price: 1299.99,
        stock: 25,
        isActive: true,
      },
      {
        title: 'Wireless Mouse',
        description: 'Ergonomic wireless mouse',
        price: 29.99,
        stock: 200,
        isActive: true,
      },
      {
        title: 'Mechanical Keyboard',
        description: 'Quiet mechanical keyboard with RGB lighting',
        price: 89.5,
        stock: 80,
        isActive: true,
      },
      {
        title: 'USB-C Dock',
        description: 'Multi-port USB-C docking station',
        price: 149.0,
        stock: 40,
        isActive: true,
      },
    ],
  });

  const createdProducts = await prisma.product.findMany({
    orderBy: { createdAt: 'asc' },
  });

  const initialOrder = await prisma.order.create({
    data: {
      userId: user.id,
      status: OrderStatus.PAID,
      totalAmount: createdProducts[0].price + createdProducts[1].price,
      items: {
        create: [
          {
            productId: createdProducts[0].id,
            quantity: 1,
            unitPrice: createdProducts[0].price,
          },
          {
            productId: createdProducts[1].id,
            quantity: 1,
            unitPrice: createdProducts[1].price,
          },
        ],
      },
    },
  });

  console.log('Seed complete');
  console.log({
    admin: { email: admin.email, password: 'AdminPassword123' },
    user: { email: user.email, password: 'SecurePassword123' },
    productsCreated: products.count,
    orderId: initialOrder.id,
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
