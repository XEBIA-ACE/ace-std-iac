import { test, expect } from '@playwright/test';

/**
 * @tag @regression @visual
 * Visuelles Testen: Screenshot-Vergleich (Snapshot-Tests)
 *
 * Beim ersten Lauf werden Basis-Screenshots erstellt.
 * Danach werden Abweichungen erkannt.
 *
 * Ausführen:  npx playwright test --update-snapshots  (um Baselines zu aktualisieren)
 */
test.describe('Visuelles Testen – Screenshot-Vergleiche', () => {
  test('@regression Startseite sieht wie erwartet aus (Desktop)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Animationen deaktivieren für stabile Screenshots
    await page.addStyleTag({
      content: `
        *, *::before, *::after {
          animation-duration: 0s !important;
          transition-duration: 0s !important;
        }
      `,
    });

    await expect(page).toHaveScreenshot('homepage-desktop.png', {
      maxDiffPixels: 200,
      fullPage: true,
    });
  });

  test('@regression Startseite sieht wie erwartet aus (Mobile)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    await page.addStyleTag({
      content: `
        *, *::before, *::after {
          animation-duration: 0s !important;
          transition-duration: 0s !important;
        }
      `,
    });

    await expect(page).toHaveScreenshot('homepage-mobile.png', {
      maxDiffPixels: 200,
      fullPage: true,
    });
  });
});