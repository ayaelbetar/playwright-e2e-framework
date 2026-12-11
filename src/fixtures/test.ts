import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { BookingClient } from '../api/BookingClient';

type Fixtures = {
  loginPage: LoginPage;
  inventory: InventoryPage;
  cart: CartPage;
  checkout: CheckoutPage;
  bookings: BookingClient;
};

/**
 * Page objects and API clients are injected as fixtures, so a test asks for what it needs
 * and never builds objects or repeats setup itself.
 */
export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventory: async ({ page }, use) => use(new InventoryPage(page)),
  cart: async ({ page }, use) => use(new CartPage(page)),
  checkout: async ({ page }, use) => use(new CheckoutPage(page)),
  bookings: async ({ request }, use) => use(new BookingClient(request)),
});

export { expect } from '@playwright/test';

/** Saved session for the standard user, written once by tests/auth.setup.ts. */
export const STANDARD_USER_STATE = '.auth/standard-user.json';
