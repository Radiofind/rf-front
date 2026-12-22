import { expect, test } from '../fixtures/test';
import { API_URL, registerUser } from '../fixtures/api';
import { publicIdOf } from '../fixtures/database';
import { bearer, GENERAL_SETTINGS_URL } from '../fixtures/tracks';
import { FollowersPage } from '../pages/followers.page';
import { SidebarPage } from '../pages/sidebar.page';

import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { ITestUser } from '../fixtures/api';

const USERS_URL: string = `${API_URL}/users`;

const FOLLOWERS_URL: string = `${USERS_URL}/me/followers`;

interface IFollowerBody {
  publicId: string;
  displayName: string;
  avatarUrl: string | null;
  shortDescription: string | null;
  genres: string[];
  followedAt: string;
  following: boolean;
  canFollow: boolean;
}

interface IFollowersBody {
  items: IFollowerBody[];
  totalElements: number;
  hasNext: boolean;
}

const follow = async (
  request: APIRequestContext,
  follower: ITestUser,
  followee: ITestUser,
): Promise<void> => {
  const response: APIResponse = await request.put(
    `${USERS_URL}/${publicIdOf(followee.email)}/follow`,
    { headers: bearer(follower.token) },
  );

  expect(response.status()).toBe(204);
};

const readFollowers = async (
  request: APIRequestContext,
  user: ITestUser,
  params: Record<string, string> = {},
): Promise<IFollowersBody> => {
  const response: APIResponse = await request.get(FOLLOWERS_URL, {
    headers: bearer(user.token),
    params: params,
  });

  expect(response.status()).toBe(200);

  return (await response.json()) as IFollowersBody;
};

const describeArtist = async (
  request: APIRequestContext,
  artist: ITestUser,
  artistName: string | null,
): Promise<void> => {
  const response: APIResponse = await request.put(`${USERS_URL}/me/profile`, {
    headers: bearer(artist.token),
    data: {
      name: artist.name,
      surname: artist.surname,
      email: artist.email,
      recoveryEmail: null,
      artistType: 'BAND',
      artistName: artistName,
      shortDescription: 'Analytical soundscapes',
      description: null,
      mainGenres: ['TECHNO', 'AMBIENT', 'GRUNGE'],
      additionalGenres: [],
      socialLinks: null,
    },
  });

  expect(response.status()).toBe(200);
};

const setVisibility = async (
  request: APIRequestContext,
  owner: ITestUser,
  visibility: 'EVERYONE' | 'FOLLOWERS' | 'ONLY_ME',
): Promise<void> => {
  const response: APIResponse = await request.put(GENERAL_SETTINGS_URL, {
    headers: bearer(owner.token),
    data: {
      language: 'EN',
      radioMode: false,
      profileVisibility: visibility,
      allowDownloads: true,
      audioQuality: 'HIGH',
      accentColor: 'VIOLET',
    },
  });

  expect(response.status()).toBe(200);
};

test.describe('followers', () => {
  test.describe('GET /users/me/followers', () => {
    test('is empty for an account nobody follows', async ({ request, user }) => {
      expect(await readFollowers(request, user)).toMatchObject({ items: [], totalElements: 0 });
    });

    test('requires sign-in', async ({ request }) => {
      const response: APIResponse = await request.get(FOLLOWERS_URL);

      expect(response.status()).toBe(401);
    });

    test('lists a follower by their public name without personal data', async ({
      request,
      user,
    }) => {
      const fan: ITestUser = await registerUser({ name: 'Grace', surname: 'Hopper' });
      await follow(request, fan, user);

      const followers: IFollowersBody = await readFollowers(request, user);

      expect(followers.items).toHaveLength(1);
      expect(followers.items[0]).toMatchObject({
        publicId: publicIdOf(fan.email),
        displayName: 'Grace H.',
        following: false,
        canFollow: true,
      });
      expect(Date.parse(followers.items[0]?.followedAt ?? '')).not.toBeNaN();
      expect(JSON.stringify(followers)).not.toContain(fan.email);
      expect(JSON.stringify(followers)).not.toContain(fan.surname);
    });

    test('shows the description and genres of a public follower', async ({ request, user }) => {
      const fan: ITestUser = await registerUser();
      await describeArtist(request, fan, 'The Engines');
      await follow(request, fan, user);

      const followers: IFollowersBody = await readFollowers(request, user);

      expect(followers.items[0]).toMatchObject({
        displayName: 'Ada L.',
        shortDescription: 'Analytical soundscapes',
        genres: ['TECHNO', 'AMBIENT', 'GRUNGE'],
      });
    });

    test('marks a follower the user follows back', async ({ request, user }) => {
      const fan: ITestUser = await registerUser();
      await follow(request, fan, user);
      await follow(request, user, fan);

      const followers: IFollowersBody = await readFollowers(request, user);

      expect(followers.items[0]?.following).toBe(true);
    });

    test('hides the details of a followers-only follower until followed back', async ({
      request,
      user,
    }) => {
      const fan: ITestUser = await registerUser();
      await describeArtist(request, fan, 'The Engines');
      await setVisibility(request, fan, 'FOLLOWERS');
      await follow(request, fan, user);

      const before: IFollowersBody = await readFollowers(request, user);
      await follow(request, user, fan);
      const after: IFollowersBody = await readFollowers(request, user);

      expect(before.items[0]).toMatchObject({
        shortDescription: null,
        genres: [],
        canFollow: true,
      });
      expect(after.items[0]?.shortDescription).toBe('Analytical soundscapes');
    });

    test('offers no follow back for a private follower', async ({ request, user }) => {
      const fan: ITestUser = await registerUser();
      await follow(request, fan, user);
      await setVisibility(request, fan, 'ONLY_ME');

      const followers: IFollowersBody = await readFollowers(request, user);

      expect(followers.items[0]).toMatchObject({
        canFollow: false,
        avatarUrl: null,
        shortDescription: null,
      });
    });

    test('lists the latest followers first and sorts by name on request', async ({
      request,
      user,
    }) => {
      const zed: ITestUser = await registerUser({ name: 'Zed' });
      const amy: ITestUser = await registerUser({ name: 'amy' });
      await follow(request, amy, user);
      await follow(request, zed, user);

      const newest: IFollowersBody = await readFollowers(request, user);
      const byName: IFollowersBody = await readFollowers(request, user, {
        sort: 'NAME',
        direction: 'ASC',
      });

      expect(newest.items.map((item: IFollowerBody) => item.displayName)).toEqual([
        'Zed L.',
        'amy L.',
      ]);
      expect(byName.items.map((item: IFollowerBody) => item.displayName)).toEqual([
        'amy L.',
        'Zed L.',
      ]);
    });

    test('finds followers by first name but neither by band name nor by surname', async ({
      request,
      user,
    }) => {
      const band: ITestUser = await registerUser({ name: 'Ada', surname: 'Hopper' });
      await describeArtist(request, band, 'Neon Lights');
      await follow(request, band, user);
      await follow(request, await registerUser({ name: 'Grace', surname: 'Hopper' }), user);

      const byName: IFollowersBody = await readFollowers(request, user, { search: 'grace' });
      const byBand: IFollowersBody = await readFollowers(request, user, { search: 'neon' });
      const bySurname: IFollowersBody = await readFollowers(request, user, { search: 'hopper' });

      expect(byName.items.map((item: IFollowerBody) => item.displayName)).toEqual(['Grace H.']);
      expect(byBand.totalElements).toBe(0);
      expect(bySurname.totalElements).toBe(0);
    });

    test('pages through the followers', async ({ request, user }) => {
      await follow(request, await registerUser(), user);
      await follow(request, await registerUser(), user);

      const firstPage: IFollowersBody = await readFollowers(request, user, { size: '1' });

      expect(firstPage).toMatchObject({ totalElements: 2, hasNext: true });
      expect(firstPage.items).toHaveLength(1);
    });
  });

  test.describe('page', () => {
    test('is opened from the menu entry between Overview and Media Library', async ({
      authenticatedPage,
    }) => {
      const sidebar: SidebarPage = new SidebarPage(authenticatedPage);
      const followers: FollowersPage = new FollowersPage(authenticatedPage);
      await authenticatedPage.goto('/overview');

      await sidebar.item('Followers').click();

      await expect(authenticatedPage).toHaveURL(/\/followers$/);
      await expect(followers.title).toHaveText('Followers');
      await expect(sidebar.root.locator('.sidebar__item').nth(1)).toHaveText('Followers');
      await expect(sidebar.root.locator('.sidebar__item').nth(2)).toHaveText('Media Library');
    });

    test('invites an artist without followers to grow an audience', async ({
      authenticatedPage,
    }) => {
      const followers: FollowersPage = new FollowersPage(authenticatedPage);

      await authenticatedPage.goto('/followers');

      await expect(followers.emptyTitle).toHaveText('No followers yet');
      await expect(followers.emptySteps).toHaveText(['Publish', 'Share', 'Grow']);
      await expect(followers.search).toHaveCount(0);
    });

    test('follows a follower back from the list', async ({ authenticatedPage, request, user }) => {
      const fan: ITestUser = await registerUser({ name: 'Grace', surname: 'Hopper' });
      await follow(request, fan, user);
      const followers: FollowersPage = new FollowersPage(authenticatedPage);
      await authenticatedPage.goto('/followers');
      await expect(followers.total).toHaveText('1');

      await followers.followButton('Grace H.').click();

      await expect(followers.followButton('Grace H.')).toHaveText('Unfollow');
      expect((await readFollowers(request, user)).items[0]?.following).toBe(true);
    });

    test('opens the profile of a follower from their name', async ({
      authenticatedPage,
      request,
      user,
    }) => {
      const fan: ITestUser = await registerUser({ name: 'Grace', surname: 'Hopper' });
      await follow(request, fan, user);
      const followers: FollowersPage = new FollowersPage(authenticatedPage);
      await authenticatedPage.goto('/followers');

      await followers.names.filter({ hasText: 'Grace H.' }).click();

      await expect(authenticatedPage).toHaveURL(new RegExp(`/users/${publicIdOf(fan.email)}$`));
    });

    test('finds nobody for an unknown name and clears the search', async ({
      authenticatedPage,
      request,
      user,
    }) => {
      await follow(request, await registerUser({ name: 'Grace' }), user);
      const followers: FollowersPage = new FollowersPage(authenticatedPage);
      await authenticatedPage.goto('/followers');
      await expect(followers.rows).toHaveCount(1);

      await followers.search.fill('nobody-like-this');
      await expect(followers.root).toContainText('Nothing found for "nobody-like-this"');
      await followers.clearSearch.click();

      await expect(followers.rows).toHaveCount(1);
    });
  });
});
