import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model – Login-Seite
 */
export class LoginPage {
  readonly page: Page;
  readonly emailField: Locator;
  readonly passwordField: Locator;
  readonly submitButton: Locator;
  readonly errorMessage: Locator;
  readonly forgotPasswordLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailField       = page.getByLabel(/e-?mail|benutzername/i);
    this.passwordField    = page.getByLabel(/passwort|password/i);
    this.submitButton     = page.getByRole('button', { name: /login|anmelden|sign in/i });
    this.errorMessage     = page.locator('[role="alert"], .error, .alert-danger, [data-testid="error"]');
    this.forgotPasswordLink = page.getByRole('link', { name: /passwort vergessen|forgot password/i });
  }

  async goto() {
    await this.page.goto('/login');
    await this.page.waitForLoadState('domcontentloaded');
  }

  async login(email: string, password: string) {
    await this.emailField.fill(email);
    await this.passwordField.fill(password);
    await this.submitButton.click();
  }

  async getErrorText(): Promise<string> {
    return (await this.errorMessage.textContent()) ?? '';
  }
}