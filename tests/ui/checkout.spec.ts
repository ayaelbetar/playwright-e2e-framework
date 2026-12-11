import { test, expect, STANDARD_USER_STATE } from '../../src/fixtures/test';
import { buildCustomer } from '../../src/data/factories';

test.use({ storageState: STANDARD_USER_STATE });

test.describe('Checkout', () => {
  test.beforeEach(async ({ inventory, cart }) => {
    await inventory.goto();
    await inventory.add('sauce-labs-backpack');
    await inventory.add('sauce-labs-fleece-jacket');
    await inventory.openCart();
    await cart.checkout.click();
  });

  test('order total equals item subtotal plus tax', async ({ checkout }) => {
    await checkout.fillCustomer(buildCustomer());

    const subtotal = await checkout.amount(checkout.subtotal);
    const tax = await checkout.amount(checkout.tax);
    const total = await checkout.amount(checkout.total);

    // Backpack $29.99 + Fleece Jacket $49.99
    expect(subtotal).toBeCloseTo(79.98, 2);
    expect(total).toBeCloseTo(subtotal + tax, 2);
  });

  test('customer can place the order', async ({ checkout, inventory }) => {
    await checkout.fillCustomer(buildCustomer());
    await checkout.finish.click();
    await expect(checkout.completeHeader).toHaveText('Thank you for your order!');
    await expect(inventory.cartBadge).toBeHidden();
  });

  const missingFields = [
    { field: 'firstName', message: 'First Name is required' },
    { field: 'lastName', message: 'Last Name is required' },
    { field: 'postalCode', message: 'Postal Code is required' },
  ] as const;

  for (const { field, message } of missingFields) {
    test(`missing ${field} blocks checkout`, async ({ checkout }) => {
      await checkout.fillCustomer(buildCustomer({ [field]: '' }));
      await expect(checkout.error).toContainText(message);
    });
  }
});
