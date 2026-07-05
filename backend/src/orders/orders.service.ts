import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderStatus } from '@prisma/client';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async createOrder(userId: string, dto: CreateOrderDto) {
    const quantitiesByProductId = dto.items.reduce<Record<string, number>>(
      (acc, item) => {
        acc[item.productId] = (acc[item.productId] || 0) + item.quantity;
        return acc;
      },
      {},
    );
    const productIds = Object.keys(quantitiesByProductId);

    return this.prisma.$transaction(async (tx) => {
      const products = await tx.product.findMany({
        where: { id: { in: productIds } },
      });

      if (products.length !== productIds.length) {
        throw new BadRequestException('Some products were not found');
      }

      let total = 0;
      const orderItems = products.map((product) => {
        const quantity = quantitiesByProductId[product.id];
        if (product.stock < quantity) {
          throw new BadRequestException(
            `Insufficient stock for ${product.name}`,
          );
        }
        total += product.price * quantity;
        return {
          productId: product.id,
          quantity,
          price: product.price,
        };
      });

      const order = await tx.order.create({
        data: {
          userId,
          status: OrderStatus.PENDING,
          total,
          items: { create: orderItems },
        },
        include: { items: true },
      });

      await Promise.all(
        orderItems.map((item) =>
          tx.product.update({
            where: { id: item.productId },
            data: { stock: { decrement: item.quantity } },
          }),
        ),
      );

      return order;
    });
  }

  async listForUser(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { items: { include: { product: true } } },
    });
  }

  async listAll() {
    return this.prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      include: { items: { include: { product: true } }, user: true },
    });
  }

  async updateStatus(orderId: string, status: OrderStatus) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({
        where: { id: orderId },
        include: { items: true },
      });

      if (!existing) {
        throw new BadRequestException('Order not found');
      }

      if (
        status === OrderStatus.CANCELLED &&
        existing.status !== OrderStatus.CANCELLED
      ) {
        await Promise.all(
          existing.items.map((item) =>
            tx.product.update({
              where: { id: item.productId },
              data: { stock: { increment: item.quantity } },
            }),
          ),
        );
      }

      return tx.order.update({
        where: { id: orderId },
        data: { status },
      });
    });
  }
}
