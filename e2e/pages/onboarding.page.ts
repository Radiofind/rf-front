import { Field } from './field';

import type { Locator, Page } from '@playwright/test';

export class OnboardingPage {
  public readonly dialog: Locator;
  public readonly title: Locator;
  public readonly subtitle: Locator;
  public readonly progressDots: Locator;
  public readonly backButton: Locator;
  public readonly continueButton: Locator;
  public readonly startDiscoveringButton: Locator;
  public readonly error: Locator;
  public readonly listener: Locator;
  public readonly musician: Locator;
  public readonly genres: Locator;
  public readonly selectedGenres: Locator;
  public readonly artistTypeOptions: Locator;
  public readonly artistNameField: Field;
  public readonly bandNameField: Field;
  public readonly descriptionField: Field;

  public constructor(page: Page) {
    this.dialog = page.locator('app-onboarding-modal');
    this.title = this.dialog.locator('h2.onboarding__title');
    this.subtitle = this.dialog.locator('p.onboarding__subtitle');
    this.progressDots = this.dialog.locator('.onboarding__dot');
    this.backButton = this.dialog.getByRole('button', { name: 'Back' });
    this.continueButton = this.dialog.getByRole('button', { name: 'Continue' });
    this.startDiscoveringButton = this.dialog.getByRole('button', { name: 'Start Discovering' });
    this.error = this.dialog.locator('p.onboarding__error');
    this.listener = this.dialog.locator('label.account-card').filter({ hasText: 'Listener' });
    this.musician = this.dialog.locator('label.account-card').filter({ hasText: 'Musician' });
    this.genres = this.dialog.locator('label.genre-tile');
    this.selectedGenres = this.dialog.locator('label.genre-tile--selected');
    this.artistTypeOptions = this.dialog.locator('label.radio-field__buttons--option');
    this.artistNameField = new Field(page, 'Enter artist name');
    this.bandNameField = new Field(page, 'Enter band name');
    this.descriptionField = new Field(page, 'Tell us about your music, style, influences...');
  }

  public genre(name: string): Locator {
    return this.genres.filter({ hasText: name });
  }
}
