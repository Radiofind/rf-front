import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { concatLatestFrom } from '@ngrx/operators';
import {
  catchError,
  debounceTime,
  EMPTY,
  filter,
  from,
  map,
  merge,
  mergeMap,
  of,
  pairwise,
  switchMap,
  tap,
} from 'rxjs';
import { Constants } from '../../core/constants/constants';
import { PublicProfileService } from '../../features/services/public-profile-service/public-profile.service';
import { UploadsPreferencesService } from '../../features/services/uploads-preferences-service/uploads-preferences.service';
import { MY_UPLOADS_SEARCH_DEBOUNCE_MS } from '../../features/constants/my-uploads.constant';
import { FOLLOWER_AVATAR_DOWNLOADS } from '../../features/constants/followers.constant';
import { SnackbarService } from '../../shared/services/snackbar-service/snackbar.service';
import { untilLayoutClosed } from '../shared/session.operators';
import { FollowersPageActions } from '../ui/followers-page.actions';
import { FollowersApiActions } from './followers.actions';
import { followersFeature } from './followers.feature';

import type { Action } from '@ngrx/store';
import type { IFollower, IFollowersQuery } from '../../core/models/follower.model';
import type { IPage } from '../../core/models/page.model';

export const loadFollowers = createEffect(
  (
    actions$: Actions = inject(Actions),
    store: Store = inject(Store),
    publicProfileService: PublicProfileService = inject(PublicProfileService),
    platformId: object = inject(PLATFORM_ID),
  ) => {
    const immediate$ = actions$.pipe(
      ofType(
        FollowersPageActions.opened,
        FollowersPageActions.searchReset,
        FollowersPageActions.sortSelected,
        FollowersPageActions.pageSelected,
        FollowersPageActions.pageSizeSelected,
        FollowersPageActions.retryClicked,
        FollowersApiActions.followSaved,
      ),
    );
    const typed$ = actions$.pipe(
      ofType(FollowersPageActions.searchChanged),
      debounceTime(MY_UPLOADS_SEARCH_DEBOUNCE_MS),
    );

    return merge(immediate$, typed$).pipe(
      filter(() => isPlatformBrowser(platformId)),
      concatLatestFrom(() => store.select(followersFeature.selectQuery)),
      switchMap(([, query]: [unknown, IFollowersQuery]) =>
        publicProfileService.getFollowers(query).pipe(
          map((page: IPage<IFollower>) => FollowersApiActions.followersLoaded({ page: page })),
          catchError(() => of(FollowersApiActions.followersLoadFailed())),
          untilLayoutClosed(actions$),
        ),
      ),
    );
  },
  { functional: true },
);

export const rememberFollowersPageSize = createEffect(
  (
    actions$: Actions = inject(Actions),
    preferences: UploadsPreferencesService = inject(UploadsPreferencesService),
  ) => {
    return actions$.pipe(
      ofType(FollowersPageActions.pageSizeSelected),
      tap(({ size }: { size: number }) => {
        preferences.writePageSize(size);
      }),
    );
  },
  { functional: true, dispatch: false },
);

export const loadFollowerAvatars = createEffect(
  (
    actions$: Actions = inject(Actions),
    store: Store = inject(Store),
    publicProfileService: PublicProfileService = inject(PublicProfileService),
  ) => {
    return actions$.pipe(
      ofType(FollowersApiActions.followersLoaded),
      concatLatestFrom(() => store.select(followersFeature.selectAvatars)),
      switchMap(
        ([{ page }, avatars]: [{ page: IPage<IFollower> }, Readonly<Record<string, string>>]) =>
          from(
            page.items.filter(
              (follower: IFollower) => follower.avatarUrl && !avatars[follower.publicId],
            ),
          ).pipe(
            mergeMap(
              ({ publicId }: IFollower) =>
                publicProfileService.getAvatar(publicId).pipe(
                  map((avatar: Blob) =>
                    FollowersApiActions.avatarLoaded({
                      publicId: publicId,
                      url: URL.createObjectURL(avatar),
                    }),
                  ),
                  catchError(() => EMPTY),
                ),
              FOLLOWER_AVATAR_DOWNLOADS,
            ),
            untilLayoutClosed(actions$),
          ),
      ),
    );
  },
  { functional: true },
);

export const releaseFollowerAvatars = createEffect(
  (store: Store = inject(Store)) => {
    return store.select(followersFeature.selectAvatars).pipe(
      pairwise(),
      tap(
        ([previous, current]: [
          Readonly<Record<string, string>>,
          Readonly<Record<string, string>>,
        ]) => {
          const kept: Set<string> = new Set<string>(Object.values(current));

          Object.values(previous)
            .filter((url: string) => !kept.has(url))
            .forEach((url: string) => {
              URL.revokeObjectURL(url);
            });
        },
      ),
    );
  },
  { functional: true, dispatch: false },
);

export const saveFollowerFollow = createEffect(
  (
    actions$: Actions = inject(Actions),
    publicProfileService: PublicProfileService = inject(PublicProfileService),
  ) => {
    return actions$.pipe(
      ofType(FollowersPageActions.followClicked, FollowersPageActions.unfollowClicked),
      mergeMap((action: Action & { publicId: string }) => {
        const following: boolean = action.type === FollowersPageActions.followClicked.type;

        return (
          following
            ? publicProfileService.follow(action.publicId)
            : publicProfileService.unfollow(action.publicId)
        ).pipe(
          map(() =>
            FollowersApiActions.followSaved({ publicId: action.publicId, following: following }),
          ),
          catchError(() => of(FollowersApiActions.followFailed({ publicId: action.publicId }))),
        );
      }),
    );
  },
  { functional: true },
);

export const reportFollowerFollowFailure = createEffect(
  (
    actions$: Actions = inject(Actions),
    snackbarService: SnackbarService = inject(SnackbarService),
  ) => {
    return actions$.pipe(
      ofType(FollowersApiActions.followFailed),
      tap(() => {
        snackbarService.error(Constants.FOLLOW_FAILED);
      }),
    );
  },
  { functional: true, dispatch: false },
);
