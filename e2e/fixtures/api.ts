import { expect, request } from '@playwright/test';

import type { APIRequestContext } from '@playwright/test';

export const API_URL: string = process.env['E2E_API_URL'] ?? 'http://localhost/api';

export const TOKEN_KEY: string = 'radiofind_token';

export interface ITestUser {
  name: string;
  surname: string;
  email: string;
  password: string;
  dateOfBirth: string;
  recoveryEmail?: string | null;
  token: string;
}

export const uniqueEmail = (prefix: string = 'e2e'): string =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}@example.com`;

export const registerUser = async (
  overrides: Partial<Omit<ITestUser, 'token'>> = {},
  { onboarded = true }: { onboarded?: boolean } = {},
): Promise<ITestUser> => {
  const context: APIRequestContext = await request.newContext();

  const user: Omit<ITestUser, 'token'> = {
    name: 'Ada',
    surname: 'Lovelace',
    email: uniqueEmail(),
    password: 'Passw0rd!',
    dateOfBirth: '1994-03-07',
    ...overrides,
  };

  const response = await context.post(`${API_URL}/auth/register`, {
    data: {
      name: user.name,
      surname: user.surname,
      email: user.email,
      recoveryEmail: user.recoveryEmail ?? null,
      dateOfBirth: user.dateOfBirth,
      password: user.password,
    },
  });

  expect(response.status(), `registration failed for ${user.email}`).toBe(200);

  const body = (await response.json()) as { token: string | null };

  if (body.token === null) {
    throw new Error(`registration returned no token for ${user.email}`);
  }

  if (onboarded) {
    await completeOnboarding(context, body.token);
  }

  await context.dispose();

  return { ...user, token: body.token };
};

export const completeOnboarding = async (
  context: APIRequestContext,
  token: string,
): Promise<void> => {
  const response = await context.put(`${API_URL}/users/me/onboarding`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { accountType: 'LISTENER', mainGenres: ['ROCK'], artistInformation: null },
  });

  expect(response.status(), 'onboarding failed').toBe(204);
};

export const deleteAccount = async (
  context: APIRequestContext,
  user: Pick<ITestUser, 'password' | 'token'>,
): Promise<void> => {
  const response = await context.delete(`${API_URL}/users/me`, {
    headers: { Authorization: `Bearer ${user.token}` },
    data: { password: user.password },
  });

  expect(response.status(), 'account deletion failed').toBe(204);
};
