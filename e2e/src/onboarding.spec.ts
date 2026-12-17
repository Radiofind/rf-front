import { expect, test } from '../fixtures/test';
import { API_URL } from '../fixtures/api';
import { OnboardingPage } from '../pages/onboarding.page';

test.describe('onboarding', () => {
  test('cannot be dismissed', async ({ newcomerPage }) => {
    const onboarding: OnboardingPage = new OnboardingPage(newcomerPage);
    await newcomerPage.goto('/media-library');
    await expect(onboarding.title).toHaveText('Choose Your Account');

    await newcomerPage.keyboard.press('Escape');
    await newcomerPage.mouse.click(5, 5);

    await expect(onboarding.dialog).toBeVisible();
    await expect(onboarding.dialog.getByRole('button', { name: 'Close modal' })).toHaveCount(0);
  });

  test('comes back after a reload until it is completed', async ({ newcomerPage }) => {
    const onboarding: OnboardingPage = new OnboardingPage(newcomerPage);
    await newcomerPage.goto('/media-library');
    await onboarding.continueButton.click();
    await expect(onboarding.title).toHaveText('What Music Do You Like?');

    await newcomerPage.reload();

    await expect(onboarding.title).toHaveText('Choose Your Account');
  });

  test('is not shown to a user who completed it', async ({ authenticatedPage }) => {
    await authenticatedPage.goto('/media-library');
    await expect(authenticatedPage.locator('app-sidebar-menu')).toBeVisible();

    await expect(new OnboardingPage(authenticatedPage).dialog).toHaveCount(0);
  });

  test('saves a listener and leads to the media library', async ({
    newcomerPage,
    newcomer,
    request,
  }) => {
    const onboarding: OnboardingPage = new OnboardingPage(newcomerPage);
    await newcomerPage.goto('/statistics');
    await expect(onboarding.progressDots).toHaveCount(2);
    await onboarding.continueButton.click();
    await expect(onboarding.continueButton).toBeDisabled();
    await onboarding.genre('Jazz').click();
    await onboarding.genre('Electronic').click();
    await expect(onboarding.selectedGenres).toHaveCount(2);

    await onboarding.continueButton.click();

    await expect(onboarding.title).toHaveText("You're All Set!");
    await expect(onboarding.subtitle).toHaveText(
      'Your listener account is ready. Start discovering new music on RADIOFIND!',
    );
    await onboarding.startDiscoveringButton.click();
    await expect(onboarding.dialog).toHaveCount(0);
    await expect(newcomerPage).toHaveURL(/\/media-library$/);
    const response = await request.get(`${API_URL}/users/me`, {
      headers: { Authorization: `Bearer ${newcomer.token}` },
    });
    expect(await response.json()).toMatchObject({
      accountType: 'LISTENER',
      onboardingCompleted: true,
    });
  });

  test('asks a musician about the artist and saves it to the profile', async ({
    newcomerPage,
    newcomer,
    request,
  }) => {
    const onboarding: OnboardingPage = new OnboardingPage(newcomerPage);
    await newcomerPage.goto('/media-library');
    await onboarding.musician.click();
    await expect(onboarding.progressDots).toHaveCount(3);
    await onboarding.continueButton.click();
    await onboarding.genre('Rock').click();
    await onboarding.continueButton.click();
    await expect(onboarding.title).toHaveText('Tell Us About Your Music');
    await onboarding.artistTypeOptions.filter({ hasText: 'Band' }).click();
    await onboarding.bandNameField.fill('The Engines');
    await onboarding.descriptionField.fill('Analytical engine rock.');

    await onboarding.continueButton.click();

    await expect(onboarding.subtitle).toHaveText(
      'Your musician account is ready. Start sharing your music on RADIOFIND!',
    );
    const response = await request.get(`${API_URL}/users/me/profile`, {
      headers: { Authorization: `Bearer ${newcomer.token}` },
    });
    expect(await response.json()).toMatchObject({
      mainGenres: ['ROCK'],
      artistType: 'BAND',
      artistName: 'The Engines',
      description: 'Analytical engine rock.',
    });
  });

  test('keeps a musician on the artist step while the name is invalid', async ({
    newcomerPage,
  }) => {
    const onboarding: OnboardingPage = new OnboardingPage(newcomerPage);
    await newcomerPage.goto('/media-library');
    await onboarding.musician.click();
    await onboarding.continueButton.click();
    await onboarding.genre('Rock').click();
    await onboarding.continueButton.click();

    await onboarding.artistNameField.fill('Артист');
    await onboarding.artistNameField.control.blur();

    await expect(onboarding.artistNameField.errors).toHaveText([
      'Only English letters are allowed',
    ]);
    await expect(onboarding.continueButton).toBeDisabled();
  });

  test('accepts no more than three genres', async ({ newcomerPage }) => {
    const onboarding: OnboardingPage = new OnboardingPage(newcomerPage);
    await newcomerPage.goto('/media-library');
    await onboarding.continueButton.click();
    await expect(onboarding.subtitle).toHaveText('Select up to 3 favourite genres');
    await onboarding.genre('Rock').click();
    await onboarding.genre('Metal').click();
    await onboarding.genre('Punk').click();

    await onboarding.genre('Jazz').click({ force: true });

    await expect(onboarding.selectedGenres).toHaveText(['Rock', 'Metal', 'Punk']);
    await expect(onboarding.genre('Jazz').locator('input')).toBeDisabled();
  });

  test('goes back without losing the chosen genres', async ({ newcomerPage }) => {
    const onboarding: OnboardingPage = new OnboardingPage(newcomerPage);
    await newcomerPage.goto('/media-library');
    await onboarding.musician.click();
    await onboarding.continueButton.click();
    await onboarding.genre('Rock').click();
    await onboarding.continueButton.click();

    await onboarding.backButton.click();

    await expect(onboarding.title).toHaveText('What Music Do You Like?');
    await expect(onboarding.selectedGenres).toHaveText(['Rock']);
  });
});
