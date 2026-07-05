import { Test, TestingModule } from '@nestjs/testing';
import { ProductsService } from './products.service';
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from '../cache/cache.service';

describe('ProductsService', () => {
  let service: ProductsService;
  let prisma: {
    product: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
      count: jest.Mock;
    };
  };
  let cache: { get: jest.Mock; set: jest.Mock; delByPrefix: jest.Mock };

  beforeEach(async () => {
    prisma = {
      product: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      },
    };
    cache = {
      get: jest.fn().mockResolvedValue(null),
      set: jest.fn().mockResolvedValue(undefined),
      delByPrefix: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: PrismaService, useValue: prisma },
        { provide: CacheService, useValue: cache },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('returns cached results without hitting Prisma when present', async () => {
      const cached = [{ id: '1' }];
      cache.get.mockResolvedValueOnce(cached);

      const result = await service.findAll({});

      expect(result).toBe(cached);
      expect(prisma.product.findMany).not.toHaveBeenCalled();
    });

    it('queries Prisma and caches the result on a miss', async () => {
      const results = [{ id: '1' }];
      prisma.product.findMany.mockResolvedValueOnce(results);

      const result = await service.findAll({ skip: 0, take: 10 });

      expect(result).toBe(results);
      expect(prisma.product.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 0, take: 10 }),
      );
      expect(cache.set).toHaveBeenCalledWith(
        expect.any(String),
        results,
        60,
      );
    });

    it('skips the cache when a cursor is provided', async () => {
      prisma.product.findMany.mockResolvedValueOnce([]);

      await service.findAll({ cursor: { id: 'abc' } });

      expect(cache.get).not.toHaveBeenCalled();
      expect(cache.set).not.toHaveBeenCalled();
    });
  });

  describe('create', () => {
    it('creates a product and invalidates the product cache', async () => {
      const created = { id: '1', name: 'Nebula Mint' };
      prisma.product.create.mockResolvedValueOnce(created);

      const result = await service.create({
        slug: 'nebula-mint',
        name: 'Nebula Mint',
        description: 'Minty',
        price: 18,
        stock: 50,
        images: [],
        categoryId: 'cat-1',
      } as any);

      expect(result).toBe(created);
      expect(cache.delByPrefix).toHaveBeenCalledWith('products:');
    });
  });

  describe('updateStock', () => {
    it('updates stock and invalidates the product cache', async () => {
      const updated = { id: '1', stock: 5 };
      prisma.product.update.mockResolvedValueOnce(updated);

      const result = await service.updateStock('1', 5);

      expect(result).toBe(updated);
      expect(prisma.product.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: { stock: 5 },
      });
      expect(cache.delByPrefix).toHaveBeenCalledWith('products:');
    });
  });

  describe('findLowStock', () => {
    it('defaults to a threshold of 10', async () => {
      prisma.product.findMany.mockResolvedValueOnce([]);

      await service.findLowStock();

      expect(prisma.product.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { stock: { lte: 10 } } }),
      );
    });
  });
});
