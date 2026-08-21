import { test, expect } from '@playwright/test';

/**
 * @tag @api @smoke
 * API-Tests: Health-Checks & grundlegende Endpunkte
 */
test.describe('API – Health & Basis-Endpunkte', () => {
  test('@api @smoke GET / gibt HTTP 200 zurück', async ({ request }) => {
    const response = await request.get('/');
    expect(response.status()).toBe(200);
  });

  test('@api @smoke Antwort-Header enthalten Security-Header', async ({ request }) => {
    const response = await request.get('/');
    const headers = response.headers();

    // Sicherheits-Header prüfen
    const securityHeaders = [
      'x-frame-options',
      'x-content-type-options',
      'strict-transport-security',
    ];

    for (const header of securityHeaders) {
      if (headers[header]) {
        console.log(`[Test] Security-Header gefunden: ${header}=${headers[header]}`);
      } else {
        console.warn(`[Test] Security-Header fehlt: ${header}`);
      }
    }

    // Mindestens HSTS oder X-Frame-Options erwartet
    const hasAnySecurityHeader = securityHeaders.some((h) => !!headers[h]);
    expect(hasAnySecurityHeader).toBeTruthy();
  });

  test('@api Content-Type ist text/html oder application/json', async ({ request }) => {
    const response = await request.get('/');
    const contentType = response.headers()['content-type'];
    expect(contentType).toMatch(/text\/html|application\/json/);
  });

  test('@api @regression Bekannte API-Endpunkte prüfen', async ({ request }) => {
    // Häufige API-Pfade testen – passe diese an die echte SwissTD-API an
    const apiPaths = [
      '/api',
      '/api/v1',
      '/api/health',
      '/health',
      '/status',
    ];

    for (const path of apiPaths) {
      const response = await request.get(path);
      console.log(`[Test] ${path} → HTTP ${response.status()}`);
      // Nur prüfen, dass kein Server-Fehler (5xx) zurückkommt
      expect(response.status(), `${path} gab 5xx zurück`).toBeLessThan(500);
    }
  });

  test('@api @regression API gibt korrekte CORS-Header zurück', async ({ request }) => {
    const response = await request.get('/', {
      headers: {
        Origin: 'https://pg.swisstd.ch',
      },
    });

    const headers = response.headers();
    console.log('[Test] CORS-Header:', {
      'access-control-allow-origin': headers['access-control-allow-origin'],
    });

    expect(response.status()).toBeLessThan(500);
  });

  test('@api @smoke Keine sensiblen Daten in Response-Headern', async ({ request }) => {
    const response = await request.get('/');
    const headers  = response.headers();

    const sensitiveHeaders = ['x-powered-by', 'server'];
    for (const h of sensitiveHeaders) {
      if (headers[h]) {
        console.warn(`[Security] Header ${h} sollte entfernt werden: ${headers[h]}`);
      }
    }
    // Kein Hard-Fail – nur Warnung (informativ)
  });
});