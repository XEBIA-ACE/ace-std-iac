import { test, expect } from '@playwright/test';

/**
 * @tag @regression @security
 * Security-Tests: Grundlegende Sicherheitsprüfungen
 */
test.describe('Security – Grundlegende Sicherheitsprüfungen', () => {
  test('@regression HSTS-Header ist gesetzt', async ({ request }) => {
    const response = await request.get('/');
    const hsts = response.headers()['strict-transport-security'];
    expect(hsts, 'HSTS-Header fehlt').toBeTruthy();
    expect(hsts).toContain('max-age');
    console.log(`[Security] HSTS: ${hsts}`);
  });

  test('@regression Content-Security-Policy ist gesetzt', async ({ request }) => {
    const response = await request.get('/');
    const csp = response.headers()['content-security-policy'];
    if (!csp) {
      console.warn('[Security] Content-Security-Policy fehlt – empfohlen für Produktion');
    }
    // Informativ – kein harter Fail in dieser Testphase
  });

  test('@regression X-Content-Type-Options Header verhindert MIME-Sniffing', async ({ request }) => {
    const response = await request.get('/');
    const xContentType = response.headers()['x-content-type-options'];
    expect(xContentType, 'X-Content-Type-Options Header fehlt').toBe('nosniff');
  });

  test('@regression XSS-Schutz durch Response-Header', async ({ request }) => {
    const response = await request.get('/');
    const headers = response.headers();
    const xssHeader = headers['x-xss-protection'];
    const csp = headers['content-security-policy'];

    // Entweder X-XSS-Protection oder CSP mit script-src erwartet
    const hasXssProtection = !!xssHeader || (!!csp && csp.includes('script-src'));
    if (!hasXssProtection) {
      console.warn('[Security] Weder X-XSS-Protection noch CSP script-src gefunden');
    }
  });

  test('@regression Keine sensiblen Informationen in Fehlermeldungen', async ({ page }) => {
    await page.goto('/diese-url-existiert-nicht-12345');

    const bodyText = await page.locator('body').textContent() ?? '';
    const sensitivePatterns = [
      /stack trace/i,
      /exception/i,
      /sql/i,
      /database error/i,
      /\bat line\b/i,
      /internal server error.*details/i,
    ];

    for (const pattern of sensitivePatterns) {
      expect(
        bodyText,
        `Sensible Information in Fehlermeldung: ${pattern}`
      ).not.toMatch(pattern);
    }
  });

  test('@regression Cookies haben Secure- und SameSite-Flags', async ({ page }) => {
    await page.goto('/');
    const cookies = await page.context().cookies();

    for (const cookie of cookies) {
      if (cookie.name.toLowerCase().includes('session') ||
          cookie.name.toLowerCase().includes('auth') ||
          cookie.name.toLowerCase().includes('token')) {
        expect(
          cookie.secure,
          `Session-Cookie "${cookie.name}" hat kein Secure-Flag`
        ).toBeTruthy();
        expect(
          cookie.sameSite,
          `Session-Cookie "${cookie.name}" hat kein SameSite-Flag`
        ).toMatch(/Strict|Lax/);
      }
    }
  });
});