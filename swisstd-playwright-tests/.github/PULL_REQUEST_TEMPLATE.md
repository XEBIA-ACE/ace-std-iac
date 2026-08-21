## 📋 Pull Request Checkliste

### ✅ Pflicht vor dem Merge
- [ ] Alle Smoke-Tests bestanden (`@smoke`)
- [ ] Alle Regression-Tests bestanden (`@regression`)
- [ ] Kein neuer Code ohne zugehörigen Testfall

### 🔍 Änderungen in dieser PR
<!-- Kurze Beschreibung der Änderungen -->

### 🧪 Testabdeckung
- [ ] Neue E2E-Tests hinzugefügt / angepasst
- [ ] Bestehende Tests sind nicht gebrochen
- [ ] Screenshots / Snapshots aktualisiert (falls nötig: `npx playwright test --update-snapshots`)

### 🔐 Security
- [ ] Keine Secrets/Passwörter im Code
- [ ] `.env.test` ist in `.gitignore`

### 📸 Screenshots (optional)
<!-- Füge relevante Screenshots ein -->