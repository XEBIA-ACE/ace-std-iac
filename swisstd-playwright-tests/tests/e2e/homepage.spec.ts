import { test, expect } from '../fixtures/base.fixture';

/**
 * @tag @smoke @regression
 * E2E-Tests: Startseite – https://pg.swisstd.ch/
 */
test.describe('Startseite – SwissTD Playground', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test('@smoke Seite lädt erfolgreich', async ({ page, homePage }) => {
    await expect(page).toHaveURL(/pg\.swisstd\.ch/);
    expect(await homePage.isPageLoaded()).toBeTruthy();
  });

  test('@smoke Seitentitel ist gesetzt und nicht leer', async ({ homePage }) => {
    const title = await homePage.getTitle();
    expect(title).toBeTruthy();
    expect(title.length).toBeGreaterThan(0);
    console.log('[Test] Seitentitel:', title);
  });

  test('@regression H1-Überschrift ist sichtbar', async ({ homePage }) => {
    await expect(homePage.heading).toBeVisible();
    const headingText = await homePage.heading.textContent();
    expect(headingText?.trim().length).toBeGreaterThan(0);
  });

  test('@regression Navigation enthält Links', async ({ homePage }) => {
    const linkCount = await homePage.navLinks.count();
    expect(linkCount).toBeGreaterThan(0);
    console.log(`[Test] Navigations-Links gefunden: ${linkCount}`);
  });

  test('@regression Footer ist vorhanden', async ({ homePage }) => {
    await expect(homePage.footer).toBeVisible();
  });

  test('@regression Keine JavaScript-Fehler auf der Startseite', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    expect(errors, `JS-Fehler gefunden: ${errors.join(', ')}`).toHaveLength(0);
  });

  test('@regression Alle Navigations-Links sind erreichbar (kein 404)', async ({ page, homePage }) => {
    await homePage.goto();

    const links = await homePage.navLinks.all();
    const internalLinks: string[] = [];

    for (const link of links) {
      const href = await link.getAttribute('href');
      if (href && href.startsWith('/') && !href.startsWith('//')) {
        internalLinks.push(href);
      }
    }

    for (const href of internalLinks) {
      const response = await page.request.get(href);
      expect(
        response.status(),
        `Seite ${href} gab Status ${response.status()} zurück`
      ).toBeLessThan(400);
    }
  });

  test('@regression Seite ist auf Mobilgerät responsiv', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const mainContent = page.getByRole('main');
    await expect(mainContent).toBeVisible();

    // Kein horizontales Scrollen erwartet
    const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
    const viewportWidth = page.viewportSize()?.width ?? 375;
    expect(bodyWidth).toBeLessThanOrEqual(viewportWidth + 5); // 5px Toleranz
  });
});