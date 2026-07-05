import { beforeEach, describe, expect, it } from 'vitest';
import {
  useCartStore,
  selectTotalItems,
  selectTotalPrice,
  type CartItem,
} from './useCartStore';

const item = (overrides: Partial<CartItem> = {}): CartItem => ({
  id: 'p1',
  name: 'Nebula Mint',
  price: 18,
  quantity: 1,
  image: '/nebula-mint.png',
  ...overrides,
});

describe('useCartStore', () => {
  beforeEach(() => {
    useCartStore.getState().clearCart();
  });

  it('adds a new item to the cart', () => {
    useCartStore.getState().addItem(item());

    expect(useCartStore.getState().items).toHaveLength(1);
    expect(selectTotalItems(useCartStore.getState())).toBe(1);
  });

  it('merges quantities when adding an existing item', () => {
    useCartStore.getState().addItem(item({ quantity: 2 }));
    useCartStore.getState().addItem(item({ quantity: 3 }));

    const items = useCartStore.getState().items;
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(5);
  });

  it('removes an item by id', () => {
    useCartStore.getState().addItem(item());
    useCartStore.getState().removeItem('p1');

    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('updates quantity for an existing item', () => {
    useCartStore.getState().addItem(item({ quantity: 1 }));
    useCartStore.getState().updateQuantity('p1', 4);

    expect(useCartStore.getState().items[0].quantity).toBe(4);
  });

  it('computes totalPrice across items', () => {
    useCartStore.getState().addItem(item({ id: 'p1', price: 18, quantity: 2 }));
    useCartStore.getState().addItem(item({ id: 'p2', price: 10, quantity: 1 }));

    expect(selectTotalPrice(useCartStore.getState())).toBe(46);
  });

  it('clears the cart', () => {
    useCartStore.getState().addItem(item());
    useCartStore.getState().clearCart();

    expect(useCartStore.getState().items).toHaveLength(0);
    expect(selectTotalPrice(useCartStore.getState())).toBe(0);
  });
});
