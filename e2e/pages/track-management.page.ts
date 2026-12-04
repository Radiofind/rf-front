import type { Locator, Page } from '@playwright/test';

export class TrackManagementPage {
  public readonly root: Locator;
  public readonly title: Locator;
  public readonly search: Locator;
  public readonly rows: Locator;
  public readonly review: Locator;
  public readonly reviewTitle: Locator;
  public readonly comment: Locator;
  public readonly approve: Locator;
  public readonly reject: Locator;
  public readonly rejectDialog: Locator;
  public readonly snackbar: Locator;

  private readonly page: Page;

  public constructor(page: Page) {
    this.page = page;
    this.root = page.locator('app-track-management-page');
    this.title = this.root.getByRole('heading', { level: 1 });
    this.search = this.root.getByRole('searchbox', { name: 'Search by track title or artist' });
    this.rows = this.root.locator('.moderation-table__row');
    this.review = this.root.locator('app-track-review-panel');
    this.reviewTitle = this.review.locator('.review__title');
    this.comment = this.review.locator('textarea');
    this.approve = this.review.getByRole('button', { name: /^Approve/ });
    this.reject = this.review.getByRole('button', { name: /^Reject/ });
    this.rejectDialog = page.locator('app-reject-track-modal');
    this.snackbar = page.locator('.snackbar__text');
  }

  public async goto(): Promise<void> {
    await this.page.goto('/track-management');
  }

  public tab(label: string): Locator {
    return this.root.locator('.moderation__tab', { hasText: label });
  }

  public row(title: string): Locator {
    return this.rows.filter({ hasText: title });
  }

  public async chooseRejectionReason(reason: string): Promise<void> {
    await this.rejectDialog.getByRole('button', { name: /Choose a reason/ }).click();
    await this.page.getByRole('menuitemradio', { name: reason, exact: true }).click();
  }
}
