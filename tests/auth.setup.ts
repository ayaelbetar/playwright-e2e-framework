import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage';
import { users } from '../src/data/users';
import { STANDARD_USER_STATE } from '../src/fixtures/test';

// Log in once through the UI and save the session. Every UI test that needs a
// logged-in user reuses this file instead of repeating the login steps.
setup('log in as the standard user', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login(users.standard);
  await expect(page).toHaveURL(/inventory\.html/);
  await page.context().storageState({ path: STANDARD_USER_STATE });
});
