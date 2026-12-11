import { test, expect, STANDARD_USER_STATE } from '../../src/fixtures/test';

test.use({ storageState: STANDARD_USER_STATE });

test.describe('Cart', () => {
  test.beforeEach(async ({ inventory }) => {
    await inventory.goto();
  });

  test('badge counts items as they are added and removed', async ({ inventory }) => {
    await inventory.add('sauce-labs-backpack');
    await inventory.add('sauce-labs-bike-light');
    await expect(inventory.cartBadge).toHaveText('2');

    await inventory.remove('sauce-labs-backpack');
    await expect(inventory.cartBadge).toHaveText('1');

    await inventory.remove('sauce-labs-bike-light');
    await expect(inventory.cartBadge).toBeHidden();
  });

  test('cart keeps the chosen items after navigation', async ({ inventory, cart }) => {
    await inventory.add('sauce-labs-onesie');
    await inventory.openCart();
    await expect(cart.itemNames).toHaveText(['Sauce Labs Onesie']);
  });

  test('sorting by price low to high orders every product', async ({ inventory }) => {
    await inventory.sortBy('lohi');
    const prices = await inventory.priceValues();
    expect(prices.length).toBeGreaterThan(1);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('sorting by price high to low orders every product', async ({ inventory }) => {
    await inventory.sortBy('hilo');
    const prices = await inventory.priceValues();
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });
});
