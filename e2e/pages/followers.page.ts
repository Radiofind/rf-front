import type { Locator, Page } from '@playwright/test';

export class FollowersPage {
  public readonly root: Locator;
  public readonly title: Locator;
  public readonly total: Locator;
  public readonly rows: Locator;
  public readonly names: Locator;
  public readonly search: Locator;
  public readonly emptyTitle: Locator;
  public readonly emptySteps: Locator;
  public readonly clearSearch: Locator;

  public constructor(page: Page) {
    this.root = page.locator('app-followers-page');
    this.title = this.root.getByRole('heading', { level: 1 });
    this.total = this.root.locator('.followers__total-value');
    this.rows = this.root.locator('.followers-table__row');
    this.names = this.root.locator('.followers-table__name');
    this.search = this.root.getByRole('searchbox', { name: 'Search followers by name' });
    this.emptyTitle = this.root.locator('.no-followers__title');
    this.emptySteps = this.root.locator('.no-followers__step-title');
    this.clearSearch = this.root
      .locator('app-followers-empty-state')
      .getByRole('button', { name: 'Clear search' });
  }

  public row(name: string): Locator {
    return this.rows.filter({ hasText: name });
  }

  public followButton(name: string): Locator {
    return this.row(name).locator('app-follow-button button');
  }
}
