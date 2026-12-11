import { test, expect } from '../../src/fixtures/test';
import { users } from '../../src/data/users';

// These tests start logged out on purpose.
test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user lands on the product list', async ({ loginPage, inventory, page }) => {
    await loginPage.login(users.standard);
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventory.title).toHaveText('Products');
  });

  test('locked-out user sees a clear error and stays on login', async ({ loginPage, page }) => {
    await loginPage.login(users.lockedOut);
    await loginPage.expectError('Sorry, this user has been locked out');
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

  test('wrong password is rejected', async ({ loginPage }) => {
    await loginPage.login(users.standard, 'wrong-password');
    await loginPage.expectError('Username and password do not match');
  });

  test('empty username is caught before submit reaches the server', async ({ loginPage }) => {
    await loginPage.submit.click();
    await loginPage.expectError('Username is required');
  });

  test('a protected page cannot be opened without logging in', async ({ page, loginPage }) => {
    await page.goto('/inventory.html');
    await loginPage.expectError("You can only access '/inventory.html' when you are logged in");
  });
});
