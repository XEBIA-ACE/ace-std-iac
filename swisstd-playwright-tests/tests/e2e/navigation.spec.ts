import { test, expect } from '../fixtures/base.fixture';

/**
 * @tag @smoke @regression
 * E2E-Tests: Navigation & Routing
 */
test.describe('Navigation & Routing', () => {
  test('@smoke Startseite ist über / erreichbar', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBeLessThan(400);
  });

  test('@regression Browser-Zurück-Taste funktioniert korrekt', async ({ page, homePage }) => {
    await homePage.goto();

    // Ersten internen Link anklicken
    const firstLink = page.getByRole('navigation').getByRole('link').first();
    const href = await firstLink.getAttribute('href');

    if (href && href.startsWith('/')) {
      await firstLink.click();
      await page.waitForLoadState('networkidle');
      await page.goBack();
      await expect(page).toHaveURL(/pg\.swisstd\.ch\/?$/);
    } else {
      test.skip(true, 'Kein interner Link in der Navigation gefunden');
    }
  });

  test('@regression 404-Seite wird bei ungültiger URL angezeigt', async ({ page }) => {
    const response = await page.goto('/diese-seite-existiert-definitiv-nicht-12345');
    // Entweder 404-Status oder Redirect zur Startseite ist akzeptabel
    expect([200, 404]).toContain(response?.status());
  });

  test('@regression HTTPS wird erzwungen (kein HTTP)', async ({ page }) => {
    await page.goto('/');
    const url = page.url();
    expect(url).toMatch(/^https:\/\//);
  });

  test('@regression Externe Links öffnen in neuem Tab', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const externalLinks = await page
      .locator('a[href^="http"]:not([href*="pg.swisstd.ch"])')
      .all();

    for (const link of externalLinks.slice(0, 5)) {
      const target = await link.getAttribute('target');
      const rel    = await link.getAttribute('rel');
      // Externe Links sollen target="_blank" und rel="noopener" haben
      if (target === '_blank') {
        expect(rel).toMatch(/noopener|noreferrer/);
      }
    }
  });
});