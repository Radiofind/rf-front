import { test as base, expect } from '@playwright/test';
import { registerUser, TOKEN_KEY } from './api';

import type { Page } from '@playwright/test';
import type { ITestUser } from './api';

interface IFixtures {
  user: ITestUser;
  authenticatedPage: Page;
  newcomer: ITestUser;
  newcomerPage: Page;
}

const signIn = async (page: Page, token: string): Promise<void> => {
  const storageEntry: [string, string] = [TOKEN_KEY, token];

  await page.addInitScript(([key, value]) => {
    window.localStorage.setItem(key, value);
  }, storageEntry);
};

export const test = base.extend<IFixtures>({
  user: async ({}, use) => {
    await use(await registerUser());
  },

  authenticatedPage: async ({ page, user }, use) => {
    await signIn(page, user.token);
    await use(page);
  },

  newcomer: async ({}, use) => {
    await use(await registerUser({}, { onboarded: false }));
  },

  newcomerPage: async ({ page, newcomer }, use) => {
    await signIn(page, newcomer.token);
    await use(page);
  },
});

export { expect };
