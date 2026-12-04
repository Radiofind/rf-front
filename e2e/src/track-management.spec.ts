import { expect, test } from '../fixtures/test';
import { API_URL, registerUser, TOKEN_KEY } from '../fixtures/api';
import { approveTrack, publicIdOf } from '../fixtures/database';
import {
  ADMIN_REPORTS_URL,
  ADMIN_TRACKS_URL,
  ownTrackStatus,
  registerModerator,
  uniqueTitle,
  uploadPendingTrack,
} from '../fixtures/moderation';
import { bearer, TRACKS_URL } from '../fixtures/tracks';
import { ModerationReportsPage } from '../pages/moderation-reports.page';
import { SidebarPage } from '../pages/sidebar.page';
import { TrackManagementPage } from '../pages/track-management.page';

import type { APIRequestContext, APIResponse, Page } from '@playwright/test';
import type { ITestUser } from '../fixtures/api';

const latestNotificationOf = async (
  request: APIRequestContext,
  token: string,
): Promise<{ type: string; trackId: number | null } | undefined> => {
  const response: APIResponse = await request.get(`${API_URL}/users/me/notifications`, {
    headers: bearer(token),
  });
  const [latest] = (
    (await response.json()) as {
      items: { type: string; track: { id: number | null } | null }[];
    }
  ).items;

  return latest && { type: latest.type, trackId: latest.track?.id ?? null };
};

const signIn = async (page: Page, account: ITestUser): Promise<void> => {
  const entry: [string, string] = [TOKEN_KEY, account.token];

  await page.addInitScript(([key, token]) => {
    window.localStorage.setItem(key, token);
  }, entry);
};

test.describe('track moderation', () => {
  let moderator: ITestUser;

  test.beforeAll(async () => {
    moderator = await registerModerator();
  });

  test.describe('API', () => {
    test('is closed to regular users', async ({ request, user }) => {
      const listing: APIResponse = await request.get(ADMIN_TRACKS_URL, {
        headers: bearer(user.token),
      });
      const approval: APIResponse = await request.post(`${ADMIN_TRACKS_URL}/1/approve`, {
        headers: bearer(user.token),
        data: {},
      });

      expect(listing.status()).toBe(403);
      expect(approval.status()).toBe(403);
    });

    test('lists a fresh upload in the review queue with its audio', async ({ request, user }) => {
      const title: string = uniqueTitle('Queued Song');
      const trackId: number = await uploadPendingTrack(request, user.token, title);

      const queue: APIResponse = await request.get(ADMIN_TRACKS_URL, {
        headers: bearer(moderator.token),
        params: { status: 'PENDING_REVIEW', search: title },
      });
      const details: APIResponse = await request.get(`${ADMIN_TRACKS_URL}/${String(trackId)}`, {
        headers: bearer(moderator.token),
      });

      expect(
        ((await queue.json()) as { items: { id: number }[] }).items.map((item) => item.id),
      ).toEqual([trackId]);
      expect(((await details.json()) as { audioUrl: string }).audioUrl).toMatch(/\/audio\?token=/);
    });

    test('publishes an approved track and tells its owner', async ({ request, user }) => {
      const title: string = uniqueTitle('Approved Song');
      const trackId: number = await uploadPendingTrack(request, user.token, title);

      const approval: APIResponse = await request.post(
        `${ADMIN_TRACKS_URL}/${String(trackId)}/approve`,
        {
          headers: bearer(moderator.token),
          data: { comment: 'Great mix' },
        },
      );
      const publicTracks: APIResponse = await request.get(
        `${API_URL}/users/${publicIdOf(user.email)}/tracks`,
        { headers: bearer(moderator.token) },
      );
      const notifications: APIResponse = await request.get(`${API_URL}/users/me/notifications`, {
        headers: bearer(user.token),
      });

      expect(approval.status()).toBe(204);
      expect(await ownTrackStatus(request, user.token, title)).toBe('APPROVED');
      expect(
        ((await publicTracks.json()) as { items: { id: number }[] }).items.map((item) => item.id),
      ).toContain(trackId);
      expect(((await notifications.json()) as { items: { type: string }[] }).items[0]?.type).toBe(
        'TRACK_APPROVED',
      );
    });

    test('refuses a second decision on an already decided track', async ({ request, user }) => {
      const trackId: number = await uploadPendingTrack(request, user.token, uniqueTitle('Twice'));
      await request.post(`${ADMIN_TRACKS_URL}/${String(trackId)}/approve`, {
        headers: bearer(moderator.token),
        data: {},
      });

      const second: APIResponse = await request.post(
        `${ADMIN_TRACKS_URL}/${String(trackId)}/approve`,
        {
          headers: bearer(moderator.token),
          data: {},
        },
      );

      expect(second.status()).toBe(409);
    });

    test('needs a comment for the artist to reject a track', async ({ request, user }) => {
      const trackId: number = await uploadPendingTrack(request, user.token, uniqueTitle('Silent'));

      const rejection: APIResponse = await request.post(
        `${ADMIN_TRACKS_URL}/${String(trackId)}/reject`,
        {
          headers: bearer(moderator.token),
          data: { reason: 'AUDIO_QUALITY', comment: '' },
        },
      );

      expect(rejection.status()).toBe(400);
    });

    test('shows the owner why the track needs changes', async ({ request, user }) => {
      const title: string = uniqueTitle('Clipping Song');
      const trackId: number = await uploadPendingTrack(request, user.token, title);

      await request.post(`${ADMIN_TRACKS_URL}/${String(trackId)}/reject`, {
        headers: bearer(moderator.token),
        data: { reason: 'AUDIO_QUALITY', comment: 'The chorus clips at 01:24' },
      });
      const reason: APIResponse = await request.get(
        `${API_URL}/users/me/tracks/${String(trackId)}/rejection`,
        { headers: bearer(user.token) },
      );

      expect(await ownTrackStatus(request, user.token, title)).toBe('REJECTED');
      expect(await reason.json()).toMatchObject({
        reason: 'AUDIO_QUALITY',
        details: 'The chorus clips at 01:24',
      });
    });

    test('closes the open reports of a track it takes down and tells the reporter', async ({
      request,
      user,
    }) => {
      const listener: ITestUser = await registerUser();
      const trackId: number = await uploadPendingTrack(
        request,
        user.token,
        uniqueTitle('Reported'),
      );
      approveTrack(trackId);
      await request.post(`${TRACKS_URL}/${String(trackId)}/reports`, {
        headers: bearer(listener.token),
        data: { reason: 'SPAM', comment: null },
      });

      await request.post(`${ADMIN_TRACKS_URL}/${String(trackId)}/reject`, {
        headers: bearer(moderator.token),
        data: { reason: 'COPYRIGHT', comment: 'Sample not cleared' },
      });
      const resolved: APIResponse = await request.get(ADMIN_REPORTS_URL, {
        headers: bearer(moderator.token),
        params: { status: 'RESOLVED', size: '50' },
      });

      expect(
        ((await resolved.json()) as { items: { track: { id: number } }[] }).items.map(
          (item) => item.track.id,
        ),
      ).toContain(trackId);
      expect(await latestNotificationOf(request, listener.token)).toEqual({
        type: 'REPORT_RESOLVED',
        trackId: trackId,
      });
    });

    test('dismisses a report only once and tells the reporter', async ({ request, user }) => {
      const listener: ITestUser = await registerUser();
      const trackId: number = await uploadPendingTrack(
        request,
        user.token,
        uniqueTitle('Fine Song'),
      );
      approveTrack(trackId);
      await request.post(`${TRACKS_URL}/${String(trackId)}/reports`, {
        headers: bearer(listener.token),
        data: { reason: 'SPAM', comment: null },
      });
      const open: APIResponse = await request.get(ADMIN_REPORTS_URL, {
        headers: bearer(moderator.token),
        params: { size: '50' },
      });
      const reportId: number | undefined = (
        (await open.json()) as { items: { id: number; track: { id: number } }[] }
      ).items.find((item) => item.track.id === trackId)?.id;

      const first: APIResponse = await request.post(
        `${ADMIN_REPORTS_URL}/${String(reportId)}/dismiss`,
        {
          headers: bearer(moderator.token),
        },
      );
      const second: APIResponse = await request.post(
        `${ADMIN_REPORTS_URL}/${String(reportId)}/dismiss`,
        {
          headers: bearer(moderator.token),
        },
      );

      expect(first.status()).toBe(204);
      expect(second.status()).toBe(409);
      expect(await latestNotificationOf(request, listener.token)).toEqual({
        type: 'REPORT_DISMISSED',
        trackId: trackId,
      });
    });
  });

  test.describe('UI', () => {
    test('shows moderators only the moderation menu', async ({ page }) => {
      await signIn(page, moderator);
      const sidebar: SidebarPage = new SidebarPage(page);

      await page.goto('/');

      await expect(page).toHaveURL(/\/track-management$/);
      await expect(sidebar.root.locator('.sidebar__item-label')).toHaveText([
        'Track Management',
        'Reports',
      ]);
      await expect(page.getByRole('button', { name: 'Upgrade to Premium' })).toHaveCount(0);
      await expect(page.locator('app-audio-player')).toHaveCount(0);
    });

    test('shows moderators the not found page for artist pages', async ({ page }) => {
      await signIn(page, moderator);

      await page.goto('/upload-track');

      await expect(page).toHaveURL(/\/not-found$/);
    });

    test('shows regular users the not found page for the track management', async ({
      authenticatedPage,
    }) => {
      await authenticatedPage.goto('/track-management');

      await expect(authenticatedPage).toHaveURL(/\/not-found$/);
      await expect(authenticatedPage.locator('app-track-management-page')).toHaveCount(0);
    });

    test('approves a track from the review panel', async ({ page, request, user }) => {
      const title: string = uniqueTitle('Panel Approval');
      await uploadPendingTrack(request, user.token, title);
      await signIn(page, moderator);
      const management: TrackManagementPage = new TrackManagementPage(page);
      await management.goto();

      await management.search.fill(title);
      await management.row(title).click();
      await expect(management.reviewTitle).toHaveText(title);
      await management.comment.fill('Great mix');
      await management.approve.click();

      await expect(management.snackbar).toHaveText('Track approved and published');
      await expect(management.row(title)).toHaveCount(0);
      await expect.poll(() => ownTrackStatus(request, user.token, title)).toBe('APPROVED');
    });

    test('asks the artist for changes with a reason and a comment', async ({
      page,
      request,
      user,
    }) => {
      const title: string = uniqueTitle('Panel Rejection');
      await uploadPendingTrack(request, user.token, title);
      await signIn(page, moderator);
      const management: TrackManagementPage = new TrackManagementPage(page);
      await management.goto();

      await management.search.fill(title);
      await management.row(title).click();
      await management.reject.click();
      await management.chooseRejectionReason('Audio quality below broadcast standard');
      await management.rejectDialog.locator('textarea').fill('The chorus clips at 01:24');
      await management.rejectDialog.getByRole('button', { name: /^Reject/ }).click();

      await expect(management.snackbar).toHaveText('The artist was asked for changes');
      await expect.poll(() => ownTrackStatus(request, user.token, title)).toBe('REJECTED');
    });

    test('dismisses an unfounded report', async ({ page, request, user }) => {
      const title: string = uniqueTitle('Harmless Song');
      const listener: ITestUser = await registerUser();
      const trackId: number = await uploadPendingTrack(request, user.token, title);
      approveTrack(trackId);
      await request.post(`${TRACKS_URL}/${String(trackId)}/reports`, {
        headers: bearer(listener.token),
        data: { reason: 'SPAM', comment: null },
      });
      await signIn(page, moderator);
      const reports: ModerationReportsPage = new ModerationReportsPage(page);
      await reports.goto();

      await reports
        .row(title)
        .getByRole('button', { name: /^Dismiss/ })
        .click();
      await reports.confirmDialog.getByRole('button', { name: /Dismiss/ }).click();

      await expect(page.locator('.snackbar__text')).toHaveText('Report dismissed');
      await expect(reports.row(title)).toHaveCount(0);
    });

    test('opens the review of a reported track from the reports', async ({
      page,
      request,
      user,
    }) => {
      const title: string = uniqueTitle('Linked Song');
      const listener: ITestUser = await registerUser();
      const trackId: number = await uploadPendingTrack(request, user.token, title);
      approveTrack(trackId);
      await request.post(`${TRACKS_URL}/${String(trackId)}/reports`, {
        headers: bearer(listener.token),
        data: { reason: 'SPAM', comment: null },
      });
      await signIn(page, moderator);
      const reports: ModerationReportsPage = new ModerationReportsPage(page);
      const management: TrackManagementPage = new TrackManagementPage(page);
      await reports.goto();

      await reports
        .row(title)
        .getByRole('link', { name: /Review/ })
        .click();

      await expect(page).toHaveURL(new RegExp(`/track-management\\?trackId=${String(trackId)}$`));
      await expect(management.reviewTitle).toHaveText(title);
      await expect(management.review.getByRole('button', { name: /^Unpublish/ })).toBeVisible();
    });
  });
});
