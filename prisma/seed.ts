import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('AdminPass123!', 10);

  await prisma.user.upsert({
    where: { email: 'admin@celestial.test' },
    update: {},
    create: {
      email: 'admin@celestial.test',
      password: adminPassword,
      role: Role.ADMIN,
    },
  });

  const categories = await Promise.all(
    [
      { name: 'Pods', slug: 'pods' },
      { name: 'Disposables', slug: 'disposables' },
      { name: 'E-liquids', slug: 'eliquids' },
    ].map((category) =>
      prisma.category.upsert({
        where: { slug: category.slug },
        update: category,
        create: category,
      }),
    ),
  );

  const pods = categories.find((category) => category.slug === 'pods');
  const disposables = categories.find((category) => category.slug === 'disposables');
  const liquids = categories.find((category) => category.slug === 'eliquids');

  const products = [
    {
      slug: 'nebula-mint',
      name: 'Nebula Mint',
      description: 'Cool mint pod with a clean finish.',
      price: 18,
      nicStrength: '20mg',
      stock: 24,
      categoryId: pods?.id,
    },
    {
      slug: 'pink-orbit',
      name: 'Pink Orbit',
      description: 'Berry disposable with bright candy notes.',
      price: 22,
      nicStrength: '50mg',
      stock: 12,
      categoryId: disposables?.id,
    },
    {
      slug: 'pulse-mango',
      name: 'Pulse Mango',
      description: 'Mango e-liquid with a soft citrus edge.',
      price: 16,
      nicStrength: '3mg',
      stock: 6,
      categoryId: liquids?.id,
    },
  ];

  for (const product of products) {
    const categoryId = product.categoryId;
    if (!categoryId) {
      continue;
    }

    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        slug: product.slug,
        name: product.name,
        description: product.description,
        price: product.price,
        nicStrength: product.nicStrength,
        stock: product.stock,
        categoryId,
      },
      create: {
        slug: product.slug,
        name: product.name,
        description: product.description,
        price: product.price,
        nicStrength: product.nicStrength,
        stock: product.stock,
        categoryId,
        images: ['https://images.unsplash.com/photo-1523362628745-0c100150b504'],
      },
    });
  }
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  });
