import { test, expect } from '../fixtures/base.fixture';

/**
 * @tag @regression
 * E2E-Tests: Formular-Validierung
 */
test.describe('Formular-Validierung', () => {
  test('@regression Pflichtfelder werden validiert', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Alle Formulare auf der Seite prüfen
    const forms = await page.locator('form').all();
    console.log(`[Test] Formulare gefunden: ${forms.length}`);

    for (const form of forms.slice(0, 3)) {
      // Submit ohne Eingaben
      const submitBtn = form.getByRole('button', { name: /submit|senden|absenden|bestätigen/i });
      if (await submitBtn.isVisible()) {
        await submitBtn.click();

        // Entweder HTML5-Validierung oder Fehlermeldungen erwartet
        const invalidFields = await form.locator(':invalid').count();
        const errorMessages = await form.locator('[role="alert"], .error, .field-error').count();

        expect(
          invalidFields + errorMessages,
          'Pflichtfeld-Validierung fehlt'
        ).toBeGreaterThan(0);
      }
    }
  });

  test('@regression E-Mail-Validierung bei E-Mail-Feldern', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const emailInputs = await page.locator('input[type="email"]').all();

    for (const input of emailInputs) {
      await input.fill('kein-gueltiges-email');
      await input.press('Tab');

      const isInvalid = await input.evaluate((el: HTMLInputElement) => !el.validity.valid);
      expect(isInvalid).toBeTruthy();
    }
  });
});