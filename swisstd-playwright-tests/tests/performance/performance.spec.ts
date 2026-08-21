import { test, expect } from '@playwright/test';

/**
 * @tag @performance
 * Performance-Tests: Ladezeiten & Web Vitals
 */
test.describe('Performance – Ladezeiten & Web Vitals', () => {
  const THRESHOLDS = {
    LCP:  2500,  // Largest Contentful Paint  < 2.5s (Google Good)
    FID:   100,  // First Input Delay          < 100ms
    CLS:     0.1, // Cumulative Layout Shift   < 0.1
    TTFB: 800,   // Time to First Byte         < 800ms
    FCP:  1800,  // First Contentful Paint     < 1.8s
    totalLoadTime: 5000, // Gesamtladezeit     < 5s
  };

  test('@performance Startseite lädt in unter 5 Sekunden', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const loadTime = Date.now() - startTime;

    console.log(`[Perf] Gesamtladezeit: ${loadTime}ms (Schwellenwert: ${THRESHOLDS.totalLoadTime}ms)`);
    expect(loadTime).toBeLessThan(THRESHOLDS.totalLoadTime);
  });

  test('@performance Time to First Byte (TTFB) ist akzeptabel', async ({ page }) => {
    const metrics = await page.evaluate(() => {
      return new Promise<PerformanceTiming>((resolve) => {
        if (performance.timing) {
          resolve(performance.timing);
        }
      });
    });

    // TTFB via Navigation Timing API
    const navigationEntries = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      return nav ? {
        ttfb: nav.responseStart - nav.requestStart,
        domComplete: nav.domComplete,
        loadEventEnd: nav.loadEventEnd,
      } : null;
    });

    await page.goto('/');
    const navigationAfterLoad = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      return nav ? {
        ttfb: Math.round(nav.responseStart - nav.requestStart),
        domInteractive: Math.round(nav.domInteractive),
        loadEventEnd: Math.round(nav.loadEventEnd),
      } : null;
    });

    if (navigationAfterLoad) {
      console.log('[Perf] Navigation Timing:', navigationAfterLoad);
      expect(navigationAfterLoad.ttfb).toBeLessThan(THRESHOLDS.TTFB);
    }
  });

  test('@performance Web Vitals – LCP, CLS, FCP prüfen', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Web Vitals via Performance Observer
    const vitals = await page.evaluate(async () => {
      return new Promise<{ lcp?: number; cls?: number; fcp?: number }>((resolve) => {
        const results: { lcp?: number; cls?: number; fcp?: number } = {};
        let clsValue = 0;

        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            results.lcp = Math.round((entry as any).startTime);
          }
        }).observe({ type: 'largest-contentful-paint', buffered: true });

        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            clsValue += (entry as any).value;
          }
          results.cls = parseFloat(clsValue.toFixed(4));
        }).observe({ type: 'layout-shift', buffered: true });

        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.name === 'first-contentful-paint') {
              results.fcp = Math.round(entry.startTime);
            }
          }
        }).observe({ type: 'paint', buffered: true });

        setTimeout(() => resolve(results), 3000);
      });
    });

    console.log('[Perf] Web Vitals:', vitals);

    if (vitals.lcp !== undefined) {
      expect(vitals.lcp, `LCP ${vitals.lcp}ms > ${THRESHOLDS.LCP}ms`).toBeLessThan(THRESHOLDS.LCP);
    }
    if (vitals.cls !== undefined) {
      expect(vitals.cls, `CLS ${vitals.cls} > ${THRESHOLDS.CLS}`).toBeLessThan(THRESHOLDS.CLS);
    }
    if (vitals.fcp !== undefined) {
      expect(vitals.fcp, `FCP ${vitals.fcp}ms > ${THRESHOLDS.FCP}ms`).toBeLessThan(THRESHOLDS.FCP);
    }
  });

  test('@performance Keine übermässig grossen Assets (> 1 MB)', async ({ page }) => {
    const largeRequests: { url: string; size: number }[] = [];

    page.on('response', async (response) => {
      const size = parseInt(response.headers()['content-length'] ?? '0');
      if (size > 1_000_000) {
        largeRequests.push({ url: response.url(), size });
      }
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    if (largeRequests.length > 0) {
      console.warn('[Perf] Grosse Assets gefunden:');
      largeRequests.forEach(({ url, size }) => {
        console.warn(`  ${url} → ${(size / 1024 / 1024).toFixed(2)} MB`);
      });
    }

    expect(
      largeRequests,
      `${largeRequests.length} Asset(s) überschreiten 1 MB`
    ).toHaveLength(0);
  });

  test('@performance HTTP/2 oder HTTP/3 wird verwendet', async ({ page }) => {
    const response = await page.goto('/');
    expect(response).not.toBeNull();
    // Playwright gibt keine direkte HTTP-Version zurück, aber Status < 400 bestätigt Verbindung
    expect(response!.status()).toBeLessThan(400);

    const protocol = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      return nav?.nextHopProtocol ?? 'unbekannt';
    });

    console.log(`[Perf] Protokoll: ${protocol}`);
    expect(protocol).toMatch(/h2|h3|http\/2|http\/3/i);
  });
});