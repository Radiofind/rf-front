import { isDevMode } from '@angular/core';
import { provideState, provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { provideAuthState } from './auth/auth.providers';
import { userFeature } from './user/user.feature';
import { avatarFeature } from './avatar/avatar.feature';
import { profileFeature } from './profile/profile.feature';
import { settingsFeature } from './settings/settings.feature';
import { notificationsFeature } from './notifications/notifications.feature';
import { playerFeature } from './player/player.feature';
import { myUploadsFeature } from './my-uploads/my-uploads.feature';
import { mediaLibraryFeature } from './media-library/media-library.feature';
import { overviewFeature } from './overview/overview.feature';
import { followersFeature } from './followers/followers.feature';
import { accountSettingsFeature } from './account-settings/account-settings.feature';
import { statisticsFeature } from './statistics/statistics.feature';
import { publicProfileFeature } from './public-profile/public-profile.feature';
import { profileStatisticsFeature } from './profile-statistics/profile-statistics.feature';
import { trackManagementFeature } from './track-management/track-management.feature';
import { moderationReportsFeature } from './moderation-reports/moderation-reports.feature';
import * as trackManagementEffects from './track-management/track-management.effects';
import * as moderationReportsEffects from './moderation-reports/moderation-reports.effects';
import * as userEffects from './user/user.effects';
import * as avatarEffects from './avatar/avatar.effects';
import * as profileEffects from './profile/profile.effects';
import * as settingsEffects from './settings/settings.effects';
import * as notificationsEffects from './notifications/notifications.effects';
import * as playerEffects from './player/player.effects';
import * as myUploadsEffects from './my-uploads/my-uploads.effects';
import * as mediaLibraryEffects from './media-library/media-library.effects';
import * as overviewEffects from './overview/overview.effects';
import * as followersEffects from './followers/followers.effects';
import * as accountSettingsEffects from './account-settings/account-settings.effects';
import * as statisticsEffects from './statistics/statistics.effects';
import * as publicProfileEffects from './public-profile/public-profile.effects';
import * as profileStatisticsEffects from './profile-statistics/profile-statistics.effects';
import * as trackAvailabilityEffects from './track-availability/track-availability.effects';

import type { EnvironmentProviders } from '@angular/core';

export function provideAppStore(): EnvironmentProviders[] {
  return [
    provideStore(
      {},
      {
        runtimeChecks: {
          strictStateImmutability: true,
          strictActionImmutability: true,
          strictStateSerializability: true,
        },
      },
    ),
    ...provideAuthState(),
    provideStoreDevtools({ maxAge: 25, logOnly: !isDevMode() }),
  ];
}

export function provideMainLayoutStore(): EnvironmentProviders[] {
  return [
    provideState(userFeature),
    provideState(avatarFeature),
    provideState(profileFeature),
    provideState(settingsFeature),
    provideState(notificationsFeature),
    provideState(playerFeature),
    provideState(myUploadsFeature),
    provideState(mediaLibraryFeature),
    provideState(overviewFeature),
    provideState(followersFeature),
    provideState(accountSettingsFeature),
    provideState(statisticsFeature),
    provideState(publicProfileFeature),
    provideState(profileStatisticsFeature),
    provideState(trackManagementFeature),
    provideState(moderationReportsFeature),
    provideEffects(
      userEffects,
      avatarEffects,
      profileEffects,
      settingsEffects,
      notificationsEffects,
      playerEffects,
      myUploadsEffects,
      mediaLibraryEffects,
      overviewEffects,
      followersEffects,
      accountSettingsEffects,
      statisticsEffects,
      publicProfileEffects,
      profileStatisticsEffects,
      trackManagementEffects,
      moderationReportsEffects,
      trackAvailabilityEffects,
    ),
  ];
}
