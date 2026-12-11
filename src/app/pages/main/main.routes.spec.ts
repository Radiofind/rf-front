import { describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { MAIN_ROUTES } from './main.routes';
import { Links } from '../../core/constants/links';
import { unsavedChangesGuard } from '../../core/guards/unsaved-changes/unsaved-changes.guard';
import { adminOnlyGuard, userOnlyGuard } from '../../core/guards/role/role.guard';
import { ProfilePageComponent } from './profile-page/profile-page/profile-page.component';
import { EditProfilePageComponent } from './profile-page/edit-profile-page/edit-profile-page.component';

import type { Route } from '@angular/router';

describe('MAIN_ROUTES', () => {
  const routeFor = (path: string): Route => {
    const route: Route | undefined = MAIN_ROUTES.find((candidate) => candidate.path === path);

    expect(route, `no route registered for "${path}"`).toBeDefined();

    return route!;
  };

  const adminToken: string =
    'eyJhbGciOiJub25lIn0.eyJleHAiOjQxMDI0NDQ4MDAsInJvbGUiOiJBRE1JTiJ9.signature';

  const userToken: string =
    'eyJhbGciOiJub25lIn0.eyJleHAiOjQxMDI0NDQ4MDAsInJvbGUiOiJVU0VSIn0.signature';

  it.each([
    [userToken, `/${Links.MEDIA_LIBRARY_URL}`],
    [adminToken, `/${Links.TRACK_MANAGEMENT_URL}`],
  ])('sends the empty path to the home page of the signed-in role', async (token, home) => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([...MAIN_ROUTES.slice(0, 1), { path: '**', children: [] }]),
        provideMockStore({ initialState: { auth: { token: token } } }),
      ],
    });
    const harness: RouterTestingHarness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/');

    expect(TestBed.inject(Router).url).toBe(home);
  });

  it.each([
    Links.OVERVIEW_URL,
    Links.FOLLOWERS_URL,
    Links.MEDIA_LIBRARY_URL,
    Links.UPLOAD_TRACK_URL,
    Links.MY_UPLOADS_URL,
    Links.STATISTICS_URL,
    Links.SUPPORT_URL,
    Links.SUPPORT_FAQ_URL,
    Links.PROFILE_URL,
    Links.EDIT_PROFILE_URL,
  ])('keeps moderators out of the artist page %s', (path) => {
    expect(routeFor(path).canActivate).toEqual([userOnlyGuard]);
  });

  it.each([Links.TRACK_MANAGEMENT_URL, Links.MODERATION_REPORTS_URL])(
    'opens the moderation page %s to moderators only',
    async (path) => {
      const route: Route = routeFor(path);

      expect(route.canActivate).toEqual([adminOnlyGuard]);
      await expect(route.loadComponent?.()).resolves.toBeTypeOf('function');
    },
  );

  it.each([Links.USER_PROFILE_PATH, Links.SETTINGS_URL])('opens %s to every role', (path) => {
    expect(routeFor(path).canActivate).toBeUndefined();
  });

  it('lazy loads the public profile of another user', async () => {
    await expect(routeFor(Links.USER_PROFILE_PATH).loadComponent?.()).resolves.toBeTypeOf(
      'function',
    );
  });

  it.each([
    Links.OVERVIEW_URL,
    Links.FOLLOWERS_URL,
    Links.MEDIA_LIBRARY_URL,
    Links.UPLOAD_TRACK_URL,
    Links.MY_UPLOADS_URL,
    Links.STATISTICS_URL,
    Links.SUPPORT_URL,
    Links.SUPPORT_FAQ_URL,
    Links.PROFILE_URL,
    Links.EDIT_PROFILE_URL,
  ])('lazy loads the component for %s', async (path) => {
    const route: Route = routeFor(path);

    expect(route.loadComponent).toBeTypeOf('function');
    await expect(route.loadComponent?.()).resolves.toBeTypeOf('function');
  });

  it('keeps the profile view and the profile editor on separate pages', async () => {
    await expect(routeFor(Links.PROFILE_URL).loadComponent?.()).resolves.toBe(ProfilePageComponent);
    await expect(routeFor(Links.EDIT_PROFILE_URL).loadComponent?.()).resolves.toBe(
      EditProfilePageComponent,
    );
  });

  it('guards the profile editor against losing unsaved changes', () => {
    expect(routeFor(Links.EDIT_PROFILE_URL).canDeactivate).toEqual([unsavedChangesGuard]);
  });

  it('guards the track upload against losing unsaved changes', () => {
    expect(routeFor(Links.UPLOAD_TRACK_URL).canDeactivate).toEqual([unsavedChangesGuard]);
  });

  it('nests the profile editor under the profile url', () => {
    expect(Links.EDIT_PROFILE_URL).toBe(`${Links.PROFILE_URL}/edit`);
  });

  it('opens the profile editor rather than the profile view for the edit url', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(MAIN_ROUTES),
        provideMockStore({ initialState: { auth: { token: userToken } } }),
      ],
    });

    const harness: RouterTestingHarness = await RouterTestingHarness.create();

    await expect(
      harness.navigateByUrl(`/${Links.EDIT_PROFILE_URL}`, EditProfilePageComponent),
    ).resolves.toBeInstanceOf(EditProfilePageComponent);
    expect(harness.routeNativeElement?.querySelector('app-profile-page')).toBeNull();
  });

  it('lazy loads the settings layout together with its child routes', async () => {
    const route: Route = routeFor(Links.SETTINGS_URL);

    await expect(route.loadComponent?.()).resolves.toBeTypeOf('function');
    await expect(route.loadChildren?.()).resolves.toEqual(
      expect.arrayContaining([expect.objectContaining({ path: Links.GENERAL_SETTINGS_PATH })]),
    );
  });
});
