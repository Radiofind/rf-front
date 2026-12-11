import { expect } from '@playwright/test';

import type { Locator, Page } from '@playwright/test';

export class OverviewPage {
  public readonly root: Locator;
  public readonly title: Locator;
  public readonly rows: Locator;
  public readonly titles: Locator;
  public readonly search: Locator;
  public readonly snackbar: Locator;

  private readonly page: Page;

  public constructor(page: Page) {
    this.page = page;
    this.root = page.locator('app-overview-page');
    this.title = this.root.getByRole('heading', { level: 1 });
    this.rows = this.root.locator('.tracks-table__row');
    this.titles = this.root.locator('.tracks-table__title');
    this.search = this.root.getByRole('searchbox', { name: 'Search by track title or artist' });
    this.snackbar = page.locator('.snackbar__text');
  }

  public async searchFor(text: string): Promise<void> {
    await expect(this.rows.first()).toBeVisible();
    await this.search.fill(text);
  }

  public async openActions(title: string): Promise<Locator> {
    await this.root.getByRole('button', { name: `More actions for "${title}"` }).click();

    return this.page.getByRole('menuitem');
  }

  public async chooseAction(title: string, action: string): Promise<void> {
    await this.openActions(title);
    await this.page.getByRole('menuitem', { name: action }).click();
  }
}
