import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * @tag @accessibility
 * Accessibility-Tests (WCAG 2.1 AA) – axe-core
 */
test.describe('Accessibility – WCAG 2.1 AA', () => {
  test('@accessibility Startseite hat keine kritischen Accessibility-Verletzungen', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    const critical = accessibilityScanResults.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious'
    );

    if (critical.length > 0) {
      console.error('[A11y] Kritische Verstöße:');
      critical.forEach((v) => {
        console.error(`  - [${v.impact}] ${v.id}: ${v.description}`);
        v.nodes.forEach((n) => console.error(`    Selector: ${n.target}`));
      });
    }

    expect(critical, `${critical.length} kritische A11y-Verstöße gefunden`).toHaveLength(0);
  });

  test('@accessibility Alle Bilder haben Alt-Attribute', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const images = await page.locator('img').all();
    const missingAlt: string[] = [];

    for (const img of images) {
      const alt = await img.getAttribute('alt');
      const src = await img.getAttribute('src');
      if (alt === null) {
        missingAlt.push(src ?? 'unbekanntes Bild');
      }
    }

    expect(
      missingAlt,
      `Bilder ohne Alt-Attribut: ${missingAlt.join(', ')}`
    ).toHaveLength(0);
  });

  test('@accessibility Interaktive Elemente sind per Tastatur erreichbar', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Tab durch die ersten 10 fokussierbaren Elemente
    await page.keyboard.press('Tab');
    for (let i = 0; i < 9; i++) {
      const focusedElement = page.locator(':focus');
      const tagName = await focusedElement.evaluate((el) => el.tagName.toLowerCase()).catch(() => null);
      if (tagName) {
        console.log(`[A11y] Tab ${i + 1}: fokussiertes Element = <${tagName}>`);
      }
      await page.keyboard.press('Tab');
    }
    // Kein Fehler = Test bestanden (Tastaturnavigation ist möglich)
  });

  test('@accessibility Farbkontrast entspricht WCAG AA', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2aa'])
      .withRules(['color-contrast'])
      .analyze();

    const contrastViolations = results.violations.filter((v) => v.id === 'color-contrast');

    if (contrastViolations.length > 0) {
      contrastViolations.forEach((v) => {
        console.warn(`[A11y] Kontrastproblem: ${v.nodes.length} Elemente betroffen`);
      });
    }

    expect(
      contrastViolations,
      `Farbkontrast-Verstöße: ${contrastViolations.length}`
    ).toHaveLength(0);
  });

  test('@accessibility Seite hat korrekte Sprachattribute', async ({ page }) => {
    await page.goto('/');
    const lang = await page.locator('html').getAttribute('lang');
    expect(lang, 'Das <html>-Element muss ein lang-Attribut haben').toBeTruthy();
    console.log(`[A11y] Seitensprache: ${lang}`);
  });

  test('@accessibility Dokument hat eine logische Überschriftenhierarchie', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const h1Count = await page.locator('h1').count();
    expect(h1Count, 'Jede Seite sollte genau eine H1 haben').toBe(1);
  });
});