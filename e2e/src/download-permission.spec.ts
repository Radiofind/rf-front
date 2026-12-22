import { expect, test } from '../fixtures/test';
import { API_URL, registerUser } from '../fixtures/api';
import { uniqueTitle } from '../fixtures/moderation';
import { bearer, setAllowDownloads, TRACKS_URL, uploadApprovedTrack } from '../fixtures/tracks';
import { MediaLibraryPage } from '../pages/media-library.page';
import { OverviewPage } from '../pages/overview.page';

import type { APIRequestContext, APIResponse, Locator } from '@playwright/test';
import type { ITestUser } from '../fixtures/api';

interface ICatalogTrack {
  id: number;
  title: string;
  audioUrl: string;
  downloadable: boolean;
}

const catalogTracks = async (
  request: APIRequestContext,
  token: string,
  title: string,
): Promise<ICatalogTrack[]> => {
  const response: APIResponse = await request.get(TRACKS_URL, {
    headers: bearer(token),
    params: { search: title },
  });
  const body = (await response.json()) as { items: ICatalogTrack[] };

  return body.items.filter((item: ICatalogTrack) => item.title === title);
};

test.describe('download permission', () => {
  test.describe('API', () => {
    test('marks the track of an artist who turned downloads off as not downloadable', async ({
      request,
      user,
    }) => {
      const artist: ITestUser = await registerUser();
      const title: string = uniqueTitle('Locked');
      await uploadApprovedTrack(request, artist.token, title);
      await setAllowDownloads(request, artist.token, false);

      const tracks: ICatalogTrack[] = await catalogTracks(request, user.token, title);

      expect(tracks).toMatchObject([{ downloadable: false }]);
    });

    test('marks the track of an artist who allows downloads as downloadable', async ({
      request,
      user,
    }) => {
      const artist: ITestUser = await registerUser();
      const title: string = uniqueTitle('Open');
      await uploadApprovedTrack(request, artist.token, title);

      const tracks: ICatalogTrack[] = await catalogTracks(request, user.token, title);

      expect(tracks).toMatchObject([{ downloadable: true }]);
    });

    test('keeps the own track downloadable for its artist with downloads turned off', async ({
      request,
      user,
    }) => {
      const title: string = uniqueTitle('Mine');
      await uploadApprovedTrack(request, user.token, title);
      await setAllowDownloads(request, user.token, false);

      const tracks: ICatalogTrack[] = await catalogTracks(request, user.token, title);

      expect(tracks).toMatchObject([{ downloadable: true }]);
    });

    test('refuses the audio as a download but still streams it when downloads are off', async ({
      request,
      user,
    }) => {
      const artist: ITestUser = await registerUser();
      const title: string = uniqueTitle('Stream Only');
      await uploadApprovedTrack(request, artist.token, title);
      await setAllowDownloads(request, artist.token, false);
      const [track] = await catalogTracks(request, user.token, title);
      const audioUrl: string = new URL(track?.audioUrl ?? '', API_URL).toString();

      const download: APIResponse = await request.get(`${audioUrl}&download=true`);
      const stream: APIResponse = await request.get(audioUrl);

      expect(download.status()).toBe(403);
      expect(stream.status()).toBe(200);
    });

    test('refuses to count a download of a track whose artist turned downloads off', async ({
      request,
      user,
    }) => {
      const artist: ITestUser = await registerUser();
      const trackId: number = await uploadApprovedTrack(request, artist.token, uniqueTitle('No'));
      await setAllowDownloads(request, artist.token, false);

      const response: APIResponse = await request.post(
        `${TRACKS_URL}/${String(trackId)}/downloads`,
        { headers: bearer(user.token) },
      );

      expect(response.status()).toBe(403);
    });
  });

  test.describe('in the application', () => {
    test('offers no download in the overview for a track of an artist who turned downloads off', async ({
      authenticatedPage,
      request,
    }) => {
      const artist: ITestUser = await registerUser();
      const title: string = uniqueTitle('Locked Overview');
      await uploadApprovedTrack(request, artist.token, title);
      await setAllowDownloads(request, artist.token, false);
      const overview: OverviewPage = new OverviewPage(authenticatedPage);
      await authenticatedPage.goto('/overview');
      await overview.searchFor(title);
      await expect(overview.titles).toHaveText([title]);

      const actions: Locator = await overview.openActions(title);

      await expect(actions).toHaveText([
        'Track Details',
        'Go to Artist Profile',
        'Add to Library',
        'Report Track',
      ]);
    });

    test('offers no download in the media library for a track of an artist who turned downloads off', async ({
      authenticatedPage,
      request,
      user,
    }) => {
      const artist: ITestUser = await registerUser();
      const title: string = uniqueTitle('Locked Library');
      const trackId: number = await uploadApprovedTrack(request, artist.token, title);
      await setAllowDownloads(request, artist.token, false);
      await request.put(`${TRACKS_URL}/${String(trackId)}/like`, { headers: bearer(user.token) });
      const library: MediaLibraryPage = new MediaLibraryPage(authenticatedPage);
      await authenticatedPage.goto('/media-library');

      const actions: Locator = await library.openActions(title);

      await expect(actions).toHaveText([
        'Track Details',
        'Go to Artist Profile',
        'Report Track',
        'Remove from Library',
      ]);
    });

    test('offers the download again once the artist allows downloads', async ({
      authenticatedPage,
      request,
    }) => {
      const artist: ITestUser = await registerUser();
      const title: string = uniqueTitle('Reopened');
      await uploadApprovedTrack(request, artist.token, title);
      await setAllowDownloads(request, artist.token, false);
      await setAllowDownloads(request, artist.token, true);
      const overview: OverviewPage = new OverviewPage(authenticatedPage);
      await authenticatedPage.goto('/overview');
      await overview.searchFor(title);
      await expect(overview.titles).toHaveText([title]);

      const actions: Locator = await overview.openActions(title);

      await expect(actions).toContainText(['Download Track']);
    });
  });
});
