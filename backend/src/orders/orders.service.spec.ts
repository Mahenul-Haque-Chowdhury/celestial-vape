import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { PrismaService } from '../prisma/prisma.service';
import { OrderStatus } from '@prisma/client';

describe('OrdersService', () => {
  let service: OrdersService;
  let tx: {
    product: { findMany: jest.Mock; update: jest.Mock };
    order: { create: jest.Mock; findUnique: jest.Mock; update: jest.Mock };
  };
  let prisma: { $transaction: jest.Mock };

  beforeEach(async () => {
    tx = {
      product: { findMany: jest.fn(), update: jest.fn() },
      order: { create: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
    };
    prisma = {
      $transaction: jest.fn((cb: (tx: typeof tx) => unknown) => cb(tx)),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [OrdersService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
  });

  describe('createOrder', () => {
    it('throws when a product in the cart no longer exists', async () => {
      tx.product.findMany.mockResolvedValueOnce([]);

      await expect(
        service.createOrder('user-1', {
          items: [{ productId: 'missing', quantity: 1 }],
        } as any),
      ).rejects.toThrow(BadRequestException);
    });

    it('throws when requested quantity exceeds stock', async () => {
      tx.product.findMany.mockResolvedValueOnce([
        { id: 'p1', name: 'Nebula Mint', price: 18, stock: 1 },
      ]);

      await expect(
        service.createOrder('user-1', {
          items: [{ productId: 'p1', quantity: 5 }],
        } as any),
      ).rejects.toThrow('Insufficient stock for Nebula Mint');
    });

    it('creates the order and decrements stock for each item', async () => {
      tx.product.findMany.mockResolvedValueOnce([
        { id: 'p1', name: 'Nebula Mint', price: 18, stock: 10 },
      ]);
      tx.order.create.mockResolvedValueOnce({ id: 'order-1' });

      const result = await service.createOrder('user-1', {
        items: [{ productId: 'p1', quantity: 2 }],
      } as any);

      expect(result).toEqual({ id: 'order-1' });
      expect(tx.order.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: 'user-1',
            status: OrderStatus.PENDING,
            total: 36,
          }),
        }),
      );
      expect(tx.product.update).toHaveBeenCalledWith({
        where: { id: 'p1' },
        data: { stock: { decrement: 2 } },
      });
    });
  });

  describe('updateStatus', () => {
    it('throws when the order does not exist', async () => {
      tx.order.findUnique.mockResolvedValueOnce(null);

      await expect(
        service.updateStatus('missing', OrderStatus.CANCELLED),
      ).rejects.toThrow(BadRequestException);
    });

    it('restocks items when cancelling a non-cancelled order', async () => {
      tx.order.findUnique.mockResolvedValueOnce({
        id: 'order-1',
        status: OrderStatus.PENDING,
        items: [{ productId: 'p1', quantity: 2 }],
      });
      tx.order.update.mockResolvedValueOnce({
        id: 'order-1',
        status: OrderStatus.CANCELLED,
      });

      await service.updateStatus('order-1', OrderStatus.CANCELLED);

      expect(tx.product.update).toHaveBeenCalledWith({
        where: { id: 'p1' },
        data: { stock: { increment: 2 } },
      });
    });

    it('does not restock when the order is already cancelled', async () => {
      tx.order.findUnique.mockResolvedValueOnce({
        id: 'order-1',
        status: OrderStatus.CANCELLED,
        items: [{ productId: 'p1', quantity: 2 }],
      });
      tx.order.update.mockResolvedValueOnce({
        id: 'order-1',
        status: OrderStatus.CANCELLED,
      });

      await service.updateStatus('order-1', OrderStatus.CANCELLED);

      expect(tx.product.update).not.toHaveBeenCalled();
    });
  });
});
