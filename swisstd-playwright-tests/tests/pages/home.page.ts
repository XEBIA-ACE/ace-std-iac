import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object Model – Startseite (https://pg.swisstd.ch/)
 */
export class HomePage {
  readonly page: Page;
  readonly heading: Locator;
  readonly navLinks: Locator;
  readonly mainContent: Locator;
  readonly footer: Locator;
  readonly languageSwitcher: Locator;
  readonly searchInput: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading       = page.getByRole('heading', { level: 1 });
    this.navLinks      = page.getByRole('navigation').getByRole('link');
    this.mainContent   = page.getByRole('main');
    this.footer        = page.getByRole('contentinfo');
    this.languageSwitcher = page.locator('[data-testid="lang-switcher"], .language-switcher, [aria-label*="sprache" i], [aria-label*="language" i]').first();
    this.searchInput   = page.getByRole('searchbox').or(page.getByPlaceholder(/suche|search/i));
  }

  async goto() {
    await this.page.goto('/');
    await this.page.waitForLoadState('networkidle');
  }

  async getTitle(): Promise<string> {
    return this.page.title();
  }

  async isPageLoaded(): Promise<boolean> {
    await expect(this.mainContent).toBeVisible({ timeout: 10_000 });
    return true;
  }
}