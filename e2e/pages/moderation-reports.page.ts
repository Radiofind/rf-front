import type { Locator, Page } from '@playwright/test';

export class ModerationReportsPage {
  public readonly root: Locator;
  public readonly rows: Locator;
  public readonly confirmDialog: Locator;

  private readonly page: Page;

  public constructor(page: Page) {
    this.page = page;
    this.root = page.locator('app-moderation-reports-page');
    this.rows = this.root.locator('.reports-table__row');
    this.confirmDialog = page.locator('app-confirm-modal');
  }

  public async goto(): Promise<void> {
    await this.page.goto('/moderation-reports');
  }

  public row(title: string): Locator {
    return this.rows.filter({ hasText: title });
  }
}
