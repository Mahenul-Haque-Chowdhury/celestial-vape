import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { OrderStatus } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getOverview() {
    const [products, orders, lowStock, pendingOrders, activity] =
      await Promise.all([
        this.prisma.product.count(),
        this.prisma.order.count(),
        this.prisma.product.count({ where: { stock: { lte: 10 } } }),
        this.prisma.order.count({ where: { status: OrderStatus.PENDING } }),
        this.prisma.auditLog.findMany({
          take: 8,
          orderBy: { createdAt: 'desc' },
        }),
      ]);

    return {
      stats: {
        products,
        orders,
        lowStock,
        pendingOrders,
      },
      activity,
    };
  }
}
