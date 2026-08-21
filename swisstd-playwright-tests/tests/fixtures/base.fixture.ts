import { test as base, expect } from '@playwright/test';
import { HomePage } from '../pages/home.page';
import { LoginPage } from '../pages/login.page';

/**
 * Erweitertes Test-Fixture mit Page-Object-Models
 */
type SwissTDFixtures = {
  homePage: HomePage;
  loginPage: LoginPage;
};

export const test = base.extend<SwissTDFixtures>({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
});

export { expect };