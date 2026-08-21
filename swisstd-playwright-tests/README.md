# 🎭 SwissTD Playground – Automatische Playwright-Tests

Automatische Testfälle für **https://pg.swisstd.ch/** mit Playwright.

## 📁 Projektstruktur

```
├── tests/
│   ├── auth.setup.ts               # Auth-State-Setup (einmalig)
│   ├── fixtures/
│   │   └── base.fixture.ts         # Erweitertes Test-Fixture
│   ├── pages/
│   │   ├── home.page.ts            # Page Object Model – Startseite
│   │   └── login.page.ts           # Page Object Model – Login
│   ├── e2e/
│   │   ├── homepage.spec.ts        # Startseiten-Tests
│   │   ├── navigation.spec.ts      # Navigation & Routing
│   │   ├── auth.spec.ts            # Authentifizierung
│   │   └── forms.spec.ts           # Formular-Validierung
│   ├── api/
│   │   └── health.spec.ts          # API Health & Security-Header
│   ├── accessibility/
│   │   └── a11y.spec.ts            # WCAG 2.1 AA (axe-core)
│   ├── performance/
│   │   └── performance.spec.ts     # Ladezeiten & Web Vitals
│   ├── security/
│   │   └── security.spec.ts        # Sicherheits-Header
│   └── visual/
│       └── visual.spec.ts          # Screenshot-Vergleiche
├── playwright.config.ts            # Playwright-Konfiguration
├── .env.test.example               # Umgebungsvariablen (Vorlage)
└── .github/workflows/
    └── playwright-tests.yml        # GitHub Actions CI/CD
```

## 🚀 Schnellstart

```bash
# 1. Abhängigkeiten installieren
npm install

# 2. Playwright-Browser installieren
npx playwright install

# 3. Umgebungsvariablen konfigurieren
cp .env.test.example .env.test
# → .env.test mit echten Credentials befüllen

# 4. Alle Tests ausführen
npm test

# 5. Tests mit UI starten (interaktiv)
npm run test:ui

# 6. Report anzeigen
npm run test:report
```

## 🏷️ Test-Tags

| Tag | Beschreibung |
|-----|-------------|
| `@smoke` | Kritische Kernfunktionen (schnell, < 2 Min.) |
| `@regression` | Vollständige Regressionstests |
| `@api` | API-Endpunkt-Tests |
| `@accessibility` | WCAG 2.1 AA Accessibility |
| `@performance` | Ladezeiten & Web Vitals |
| `@security` | Sicherheits-Header & -Konfiguration |
| `@visual` | Screenshot-Vergleiche |

```bash
# Nur Smoke-Tests
npm run test:smoke

# Nur API-Tests
npm run test:api

# Nur Accessibility
npm run test:a11y

# Nur Performance
npm run test:perf
```

## 🔐 GitHub Actions Secrets

Folgende Secrets in GitHub Actions konfigurieren:

| Secret | Beschreibung |
|--------|-------------|
| `BASE_URL` | Ziel-URL (Standard: https://pg.swisstd.ch) |
| `TEST_USER_EMAIL` | E-Mail des Testbenutzers |
| `TEST_USER_PASSWORD` | Passwort des Testbenutzers |
| `API_BASE_URL` | API-Basis-URL |

## 🌍 Browser-Matrix

Tests laufen auf:
- 🖥️ Desktop: **Chromium**, **Firefox**, **WebKit (Safari)**
- 📱 Mobile: **Pixel 5 (Chrome)**, **iPhone 13 (Safari)**

## 📊 Berichte

Nach jedem Testlauf wird ein HTML-Report generiert:

```bash
npm run test:report
```

Der Report enthält: Traces, Screenshots bei Fehlern, Videos.

---
> Generiert für **SwissTD Playground** | https://pg.swisstd.ch

---

## ✅ Übersicht aller generierten Testdateien

Hier ist eine Zusammenfassung der vollständig generierten Playwright Test-Suite:

| Datei | Testbereich | Testfälle |
|-------|-------------|-----------|
| `tests/auth.setup.ts` | 🔐 Auth-State-Setup | 1 Setup |
| `tests/e2e/homepage.spec.ts` | 🏠 Startseite | 7 Tests |
| `tests/e2e/navigation.spec.ts` | 🗺️ Navigation | 5 Tests |
| `tests/e2e/auth.spec.ts` | 🔐 Authentifizierung | 5 Tests |
| `tests/e2e/forms.spec.ts` | 📝 Formulare | 2 Tests |
| `tests/api/health.spec.ts` | 🌐 API / Security-Header | 5 Tests |
| `tests/accessibility/a11y.spec.ts` | ♿ WCAG 2.1 AA | 6 Tests |
| `tests/performance/performance.spec.ts` | ⚡ Web Vitals | 5 Tests |
| `tests/security/security.spec.ts` | 🔒 Sicherheit | 6 Tests |
| `tests/visual/visual.spec.ts` | 👁️ Screenshots | 2 Tests |

### 🔧 Nächste Schritte

1. **`npm install && npx playwright install`** ausführen
2. **`.env.test`** aus `.env.test.example` erstellen und Credentials eintragen
3. **Login-Selektoren** in `tests/auth.setup.ts` und `tests/pages/login.page.ts` an die echte SwissTD-Login-UI anpassen
4. **GitHub Secrets** für CI/CD konfigurieren
5. **`npm run test:smoke`** für ersten Testlauf starten