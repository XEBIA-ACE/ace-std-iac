import { test as setup, expect } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';

const authFile = path.join(__dirname, '../playwright/.auth/user.json');

/**
 * Auth-Setup: Speichert den eingeloggten Zustand für alle abhängigen Tests.
 * Läuft einmalig pro Test-Session.
 */
setup('Authenticate as test user', async ({ page }) => {
  // Auth-Verzeichnis anlegen falls nicht vorhanden
  const authDir = path.dirname(authFile);
  if (!fs.existsSync(authDir)) {
    fs.mkdirSync(authDir, { recursive: true });
  }

  const email = process.env.TEST_USER_EMAIL;
  const password = process.env.TEST_USER_PASSWORD;

  // Wenn keine Credentials gesetzt → leeren Auth-State speichern (Gast-Modus)
  if (!email || !password) {
    console.warn('[auth.setup] Keine Credentials gesetzt – speichere leeren Auth-State.');
    await page.context().storageState({ path: authFile });
    return;
  }

  await page.goto('/');

  // Login-Formular suchen und ausfüllen
  // ⚠️  Selektoren müssen ggf. an die echte Login-Seite angepasst werden
  const loginLink = page.getByRole('link', { name: /login|anmelden|sign in/i });
  if (await loginLink.isVisible()) {
    await loginLink.click();
  }

  await page.waitForURL(/login|auth|signin/i, { timeout: 10_000 }).catch(() => {
    // Seite hat möglicherweise ein eingebettetes Login-Formular
  });

  await page.getByLabel(/e-?mail|benutzername/i).fill(email);
  await page.getByLabel(/passwort|password/i).fill(password);
  await page.getByRole('button', { name: /login|anmelden|sign in/i }).click();

  // Warten bis Login abgeschlossen
  await expect(page).not.toHaveURL(/login|auth|signin/i, { timeout: 15_000 });

  // Auth-State persistieren
  await page.context().storageState({ path: authFile });
  console.log('[auth.setup] Auth-State gespeichert:', authFile);
});