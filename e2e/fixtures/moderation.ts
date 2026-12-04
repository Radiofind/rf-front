import { expect, request } from '@playwright/test';
import { API_URL, registerUser, uniqueEmail } from './api';
import { promoteToModerator } from './database';
import { latestCode } from './mailpit';
import { bearer, uploadTrack } from './tracks';

import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { ITestUser } from './api';

export const ADMIN_TRACKS_URL: string = `${API_URL}/admin/tracks`;

export const ADMIN_REPORTS_URL: string = `${API_URL}/admin/reports`;

export const uniqueTitle = (title: string): string =>
  `${title} ${Math.random().toString(36).slice(2, 8)}`;

export const registerModerator = async (): Promise<ITestUser> => {
  const account: ITestUser = await registerUser({ email: uniqueEmail('e2e-mod') });
  promoteToModerator(account.email);

  const context: APIRequestContext = await request.newContext();
  const sentAfter: Date = new Date();
  const login: APIResponse = await context.post(`${API_URL}/auth/login`, {
    data: { email: account.email, password: account.password },
  });
  expect(login.status(), `login of ${account.email} failed`).toBe(200);
  const { challengeId } = (await login.json()) as { challengeId: string };

  const verified: APIResponse = await context.post(`${API_URL}/auth/verify-2fa`, {
    data: { challengeId: challengeId, code: await latestCode(context, account.email, sentAfter) },
  });
  expect(verified.status(), `two-factor login of ${account.email} failed`).toBe(200);
  const { token } = (await verified.json()) as { token: string };
  await context.dispose();

  return { ...account, token: token };
};

export const uploadPendingTrack = async (
  context: APIRequestContext,
  token: string,
  title: string,
): Promise<number> => {
  const response: APIResponse = await uploadTrack(context, token, {
    title: title,
    genres: 'GRUNGE',
  });
  expect(response.status(), `upload of "${title}" failed`).toBe(201);

  return ((await response.json()) as { id: number }).id;
};

export const ownTrackStatus = async (
  context: APIRequestContext,
  token: string,
  title: string,
): Promise<string | undefined> => {
  const response: APIResponse = await context.get(`${API_URL}/users/me/tracks`, {
    headers: bearer(token),
    params: { search: title },
  });
  const { items } = (await response.json()) as { items: { status: string }[] };

  return items[0]?.status;
};
