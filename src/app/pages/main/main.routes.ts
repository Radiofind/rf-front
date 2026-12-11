import { inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Links } from '../../core/constants/links';
import { unsavedChangesGuard } from '../../core/guards/unsaved-changes/unsaved-changes.guard';
import { adminOnlyGuard, userOnlyGuard } from '../../core/guards/role/role.guard';
import { homeUrlOf } from '../../core/guards/role/role-home';
import { authFeature } from '../../store/auth/auth.feature';

import type { Routes } from '@angular/router';

export const MAIN_ROUTES: Routes = [
  {
    path: Links.DEFAULT_PATH,
    redirectTo: () => homeUrlOf(inject(Store).selectSignal(authFeature.selectRole)()),
    pathMatch: 'full',
  },
  {
    path: Links.PROFILE_URL,
    canActivate: [userOnlyGuard],
    loadComponent: () =>
      import('./profile-page/profile-page/profile-page.component').then(
        (c) => c.ProfilePageComponent,
      ),
  },
  {
    path: Links.EDIT_PROFILE_URL,
    canActivate: [userOnlyGuard],
    loadComponent: () =>
      import('./profile-page/edit-profile-page/edit-profile-page.component').then(
        (c) => c.EditProfilePageComponent,
      ),
    canDeactivate: [unsavedChangesGuard],
  },
  {
    path: Links.USER_PROFILE_PATH,
    loadComponent: () =>
      import('./user-profile-page/user-profile-page.component').then(
        (c) => c.UserProfilePageComponent,
      ),
  },
  {
    path: Links.OVERVIEW_URL,
    canActivate: [userOnlyGuard],
    loadComponent: () =>
      import('./overview-page/overview-page.component').then((c) => c.OverviewPageComponent),
  },
  {
    path: Links.FOLLOWERS_URL,
    canActivate: [userOnlyGuard],
    loadComponent: () =>
      import('./followers-page/followers-page.component').then((c) => c.FollowersPageComponent),
  },
  {
    path: Links.MEDIA_LIBRARY_URL,
    canActivate: [userOnlyGuard],
    loadComponent: () =>
      import('./media-library-page/media-library-page.component').then(
        (c) => c.MediaLibraryPageComponent,
      ),
  },
  {
    path: Links.UPLOAD_TRACK_URL,
    canActivate: [userOnlyGuard],
    loadComponent: () =>
      import('./upload-track-page/upload-track-page.component').then(
        (c) => c.UploadTrackPageComponent,
      ),
    canDeactivate: [unsavedChangesGuard],
  },
  {
    path: Links.MY_UPLOADS_URL,
    canActivate: [userOnlyGuard],
    loadComponent: () =>
      import('./my-uploads-page/my-uploads-page.component').then((c) => c.MyUploadsPageComponent),
  },
  {
    path: Links.STATISTICS_URL,
    canActivate: [userOnlyGuard],
    loadComponent: () =>
      import('./statistics-page/statistics-page.component').then((c) => c.StatisticsPageComponent),
  },
  {
    path: Links.SUPPORT_URL,
    canActivate: [userOnlyGuard],
    loadComponent: () =>
      import('./support-page/support-page.component').then((c) => c.SupportPageComponent),
  },
  {
    path: Links.SUPPORT_FAQ_URL,
    canActivate: [userOnlyGuard],
    loadComponent: () => import('./faq-page/faq-page.component').then((c) => c.FaqPageComponent),
  },
  {
    path: Links.TRACK_MANAGEMENT_URL,
    canActivate: [adminOnlyGuard],
    loadComponent: () =>
      import('./track-management-page/track-management-page.component').then(
        (c) => c.TrackManagementPageComponent,
      ),
  },
  {
    path: Links.MODERATION_REPORTS_URL,
    canActivate: [adminOnlyGuard],
    loadComponent: () =>
      import('./moderation-reports-page/moderation-reports-page.component').then(
        (c) => c.ModerationReportsPageComponent,
      ),
  },
  {
    path: Links.SETTINGS_URL,
    loadComponent: () =>
      import('./settings-page/settings-page.component').then((c) => c.SettingsPageComponent),
    loadChildren: () => import('./settings-page/settings.routes').then((m) => m.SETTINGS_ROUTES),
  },
];
