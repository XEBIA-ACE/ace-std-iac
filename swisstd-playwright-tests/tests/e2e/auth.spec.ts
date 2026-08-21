import { test, expect } from '@playwright/test';

/**
 * @tag @smoke @regression
 * E2E-Tests: Authentifizierung
 * Hinweis: Diese Tests laufen OHNE gespeicherten Auth-State
 */
test.describe('Authentifizierung', () => {
  // Explizit keinen gespeicherten Auth-State verwenden
  test.use({ storageState: { cookies: [], origins: [] } });

  test('@smoke Login-Seite ist erreichbar', async ({ page }) => {
    // Versuche häufige Login-Pfade
    const loginPaths = ['/login', '/auth/login', '/signin', '/account/login'];
    let loginPageFound = false;

    for (const path of loginPaths) {
      const response = await page.goto(path);
      if (response && response.status() < 400) {
        loginPageFound = true;
        console.log(`[Test] Login-Seite gefunden unter: ${path}`);
        break;
      }
    }

    // Falls kein expliziter Login-Pfad → Login-Link auf Startseite suchen
    if (!loginPageFound) {
      await page.goto('/');
      const loginLink = page.getByRole('link', { name: /login|anmelden|sign in/i });
      const isVisible = await loginLink.isVisible();
      expect(isVisible || loginPageFound).toBeTruthy();
    }
  });

  test('@regression Login mit ungültigen Credentials zeigt Fehlermeldung', async ({ page }) => {
    const loginPaths = ['/login', '/auth/login', '/signin'];

    for (const path of loginPaths) {
      const response = await page.goto(path);
      if (response && response.status() < 400) {
        // Login-Formular ausfüllen
        const emailField = page.getByLabel(/e-?mail|benutzername/i);
        if (await emailField.isVisible()) {
          await emailField.fill('invalid@test.invalid');
          await page.getByLabel(/passwort|password/i).fill('WrongPassword123!');
          await page.getByRole('button', { name: /login|anmelden|sign in/i }).click();

          // Fehlermeldung oder unveränderter URL erwartet
          await page.waitForLoadState('networkidle');
          const errorLocator = page.locator('[role="alert"], .error, .alert-danger, .error-message');
          const onLoginPage = page.url().includes(path);

          expect(
            (await errorLocator.count()) > 0 || onLoginPage,
            'Nach ungültigem Login sollte Fehlermeldung erscheinen oder auf Login-Seite bleiben'
          ).toBeTruthy();
        }
        break;
      }
    }
  });

  test('@regression Passwort-Feld maskiert Eingabe', async ({ page }) => {
    const loginPaths = ['/login', '/auth/login', '/signin'];

    for (const path of loginPaths) {
      const response = await page.goto(path);
      if (response && response.status() < 400) {
        const passwordField = page.getByLabel(/passwort|password/i);
        if (await passwordField.isVisible()) {
          const fieldType = await passwordField.getAttribute('type');
          expect(fieldType).toBe('password');
        }
        break;
      }
    }
  });

  test('@regression Login-Formular hat korrektes Autocomplete-Attribut', async ({ page }) => {
    const loginPaths = ['/login', '/auth/login', '/signin'];

    for (const path of loginPaths) {
      const response = await page.goto(path);
      if (response && response.status() < 400) {
        const emailField = page.getByLabel(/e-?mail|benutzername/i);
        if (await emailField.isVisible()) {
          const autocomplete = await emailField.getAttribute('autocomplete');
          expect(['email', 'username']).toContain(autocomplete);
        }
        break;
      }
    }
  });

  test('@smoke Mit gültigen Credentials einloggen', async ({ page }) => {
    const email    = process.env.TEST_USER_EMAIL;
    const password = process.env.TEST_USER_PASSWORD;

    if (!email || !password) {
      test.skip(true, 'Keine Test-Credentials konfiguriert (TEST_USER_EMAIL / TEST_USER_PASSWORD)');
      return;
    }

    const loginPaths = ['/login', '/auth/login', '/signin'];

    for (const path of loginPaths) {
      const response = await page.goto(path);
      if (response && response.status() < 400) {
        const emailField = page.getByLabel(/e-?mail|benutzername/i);
        if (await emailField.isVisible()) {
          await emailField.fill(email);
          await page.getByLabel(/passwort|password/i).fill(password);
          await page.getByRole('button', { name: /login|anmelden|sign in/i }).click();
          await page.waitForLoadState('networkidle');

          // Nach erfolgreichem Login sollte man NICHT mehr auf der Login-Seite sein
          expect(page.url()).not.toMatch(/login|signin|auth/i);
          console.log('[Test] Login erfolgreich, weitergelietet zu:', page.url());
        }
        break;
      }
    }
  });
});