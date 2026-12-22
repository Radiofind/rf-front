import { expect, test } from '../fixtures/test';
import { registerUser } from '../fixtures/api';
import { rejectTrack } from '../fixtures/database';
import { uniqueTitle, uploadPendingTrack } from '../fixtures/moderation';
import { bearer, GENERAL_SETTINGS_URL, TRACKS_URL, uploadApprovedTrack } from '../fixtures/tracks';
import { MediaLibraryPage } from '../pages/media-library.page';
import { OverviewPage } from '../pages/overview.page';
import { SidebarPage } from '../pages/sidebar.page';

import type { APIResponse, Locator } from '@playwright/test';
import type { ITestUser } from '../fixtures/api';

test.describe('overview', () => {
  test.describe('GET /tracks', () => {
    test('lists published tracks only, leaving out tracks in review and rejected ones', async ({
      request,
      user,
    }) => {
      const artist: ITestUser = await registerUser();
      const tag: string = uniqueTitle('Catalog');
      await uploadApprovedTrack(request, artist.token, `${tag} Published`);
      await uploadPendingTrack(request, artist.token, `${tag} In Review`);
      rejectTrack(await uploadPendingTrack(request, artist.token, `${tag} Rejected`));

      const response: APIResponse = await request.get(TRACKS_URL, {
        headers: bearer(user.token),
        params: { search: tag },
      });

      expect(response.status()).toBe(200);
      const body = (await response.json()) as { items: { title: string }[] };
      expect(body.items.map((track) => track.title)).toEqual([`${tag} Published`]);
    });

    test('requires sign-in', async ({ request }) => {
      const response: APIResponse = await request.get(TRACKS_URL);

      expect(response.status()).toBe(401);
    });

    test('shows the details of a published track even when the artist profile is private', async ({
      request,
      user,
    }) => {
      const artist: ITestUser = await registerUser();
      const trackId: number = await uploadApprovedTrack(
        request,
        artist.token,
        uniqueTitle('Private Artist Song'),
      );
      const hidden: APIResponse = await request.put(GENERAL_SETTINGS_URL, {
        headers: bearer(artist.token),
        data: {
          language: 'EN',
          radioMode: false,
          profileVisibility: 'ONLY_ME',
          allowDownloads: true,
          audioQuality: 'HIGH',
          accentColor: 'VIOLET',
        },
      });
      expect(hidden.status()).toBe(200);

      const response: APIResponse = await request.get(`${TRACKS_URL}/${String(trackId)}/details`, {
        headers: bearer(user.token),
      });

      expect(response.status()).toBe(200);
      expect(await response.json()).toMatchObject({ id: trackId, uploadedBy: null });
    });
  });

  test.describe('page', () => {
    test('opens from the top of the menu', async ({ authenticatedPage }) => {
      const sidebar: SidebarPage = new SidebarPage(authenticatedPage);
      const overview: OverviewPage = new OverviewPage(authenticatedPage);
      await authenticatedPage.goto('/media-library');

      await expect(sidebar.root.locator('.sidebar__item').first()).toHaveText('Overview');
      await sidebar.item('Overview').click();

      await expect(authenticatedPage).toHaveURL(/\/overview$/);
      await expect(overview.title).toHaveText('Overview');
    });

    test('finds a published track but not one that is still in review', async ({
      authenticatedPage,
      request,
    }) => {
      const artist: ITestUser = await registerUser();
      const tag: string = uniqueTitle('Discover');
      await uploadApprovedTrack(request, artist.token, `${tag} Published`);
      await uploadPendingTrack(request, artist.token, `${tag} In Review`);
      const overview: OverviewPage = new OverviewPage(authenticatedPage);
      await authenticatedPage.goto('/overview');

      await overview.searchFor(tag);

      await expect(overview.titles).toHaveText([`${tag} Published`]);
    });

    test('adds a track of another artist to the library from its actions', async ({
      authenticatedPage,
      request,
    }) => {
      const artist: ITestUser = await registerUser();
      const title: string = uniqueTitle('Keeper');
      await uploadApprovedTrack(request, artist.token, title);
      const overview: OverviewPage = new OverviewPage(authenticatedPage);
      const library: MediaLibraryPage = new MediaLibraryPage(authenticatedPage);
      await authenticatedPage.goto('/overview');
      await overview.searchFor(title);
      await expect(overview.titles).toHaveText([title]);

      await overview.chooseAction(title, 'Add to Library');

      await expect(overview.snackbar).toHaveText('Track added to your library');
      const actions: Locator = await overview.openActions(title);
      await expect(actions).toContainText(['Remove from Library']);
      await authenticatedPage.goto('/media-library');
      await expect(library.rows.filter({ hasText: title })).toHaveCount(1);
    });

    test('offers neither the artist profile nor a report for an own track', async ({
      authenticatedPage,
      request,
      user,
    }) => {
      const title: string = uniqueTitle('Own Song');
      await uploadApprovedTrack(request, user.token, title);
      const overview: OverviewPage = new OverviewPage(authenticatedPage);
      await authenticatedPage.goto('/overview');
      await overview.searchFor(title);
      await expect(overview.titles).toHaveText([title]);

      const actions: Locator = await overview.openActions(title);

      await expect(actions).toHaveText(['Track Details', 'Add to Library', 'Download Track']);
    });
  });
});
