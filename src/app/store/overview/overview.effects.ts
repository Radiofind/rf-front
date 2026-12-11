import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { concatLatestFrom } from '@ngrx/operators';
import { catchError, concatMap, debounceTime, filter, map, merge, of, switchMap, tap } from 'rxjs';
import { TrackService } from '../../features/services/track-service/track.service';
import { UploadsPreferencesService } from '../../features/services/uploads-preferences-service/uploads-preferences.service';
import { MY_UPLOADS_SEARCH_DEBOUNCE_MS } from '../../features/constants/my-uploads.constant';
import { OVERVIEW_MESSAGES } from '../../features/constants/overview.constant';
import { SnackbarService } from '../../shared/services/snackbar-service/snackbar.service';
import { isNotFound } from '../../shared/helpers/http/http.helpers';
import { PlayerApiActions } from '../player/player.actions';
import { untilLayoutClosed } from '../shared/session.operators';
import { TrackAvailabilityActions } from '../track-availability/track-availability.actions';
import { OverviewPageActions } from '../ui/overview-page.actions';
import { OverviewApiActions } from './overview.actions';
import { overviewFeature } from './overview.feature';

import type { Action } from '@ngrx/store';
import type { IPage } from '../../core/models/page.model';
import type { ICatalogQuery, ITrack } from '../../core/models/track.model';

export const loadCatalog = createEffect(
  (
    actions$: Actions = inject(Actions),
    store: Store = inject(Store),
    trackService: TrackService = inject(TrackService),
    platformId: object = inject(PLATFORM_ID),
  ) => {
    const immediate$ = actions$.pipe(
      ofType(
        OverviewPageActions.opened,
        OverviewPageActions.searchReset,
        OverviewPageActions.sortSelected,
        OverviewPageActions.pageSelected,
        OverviewPageActions.pageSizeSelected,
        OverviewPageActions.retryClicked,
      ),
    );
    const typed$ = actions$.pipe(
      ofType(OverviewPageActions.searchChanged),
      debounceTime(MY_UPLOADS_SEARCH_DEBOUNCE_MS),
    );
    const trackVanished$ = actions$.pipe(
      ofType(TrackAvailabilityActions.trackUnavailable),
      concatLatestFrom(() => store.select(overviewFeature.selectIsLoaded)),
      filter(([, isLoaded]: [Action, boolean]) => isLoaded),
    );

    return merge(immediate$, typed$, trackVanished$).pipe(
      filter(() => isPlatformBrowser(platformId)),
      concatLatestFrom(() => store.select(overviewFeature.selectQuery)),
      switchMap(([, query]: [unknown, ICatalogQuery]) =>
        trackService.getCatalog(query).pipe(
          map((page: IPage<ITrack>) => OverviewApiActions.catalogLoaded({ page: page })),
          catchError(() => of(OverviewApiActions.catalogLoadFailed())),
          untilLayoutClosed(actions$),
        ),
      ),
    );
  },
  { functional: true },
);

export const rememberOverviewPageSize = createEffect(
  (
    actions$: Actions = inject(Actions),
    preferences: UploadsPreferencesService = inject(UploadsPreferencesService),
  ) => {
    return actions$.pipe(
      ofType(OverviewPageActions.pageSizeSelected),
      tap(({ size }: { size: number }) => {
        preferences.writePageSize(size);
      }),
    );
  },
  { functional: true, dispatch: false },
);

export const saveLibraryChoice = createEffect(
  (actions$: Actions = inject(Actions), trackService: TrackService = inject(TrackService)) => {
    return actions$.pipe(
      ofType(OverviewPageActions.libraryToggled),
      concatMap(({ trackId, liked }: { trackId: number; liked: boolean }) =>
        trackService.setLiked(trackId, liked).pipe(
          map(() => OverviewApiActions.librarySaved({ trackId: trackId, liked: liked })),
          catchError((error: unknown) =>
            of(
              isNotFound(error)
                ? TrackAvailabilityActions.trackUnavailable()
                : OverviewApiActions.librarySaveFailed(),
            ),
          ),
        ),
      ),
    );
  },
  { functional: true },
);

export const shareSavedLibraryChoice = createEffect(
  (actions$: Actions = inject(Actions)) => {
    return actions$.pipe(
      ofType(OverviewApiActions.librarySaved),
      map(({ trackId, liked }: { trackId: number; liked: boolean }) =>
        PlayerApiActions.likeSaved({ trackId: trackId, liked: liked }),
      ),
    );
  },
  { functional: true },
);

export const reportOverviewActionOutcome = createEffect(
  (
    actions$: Actions = inject(Actions),
    snackbarService: SnackbarService = inject(SnackbarService),
  ) => {
    return merge(
      actions$.pipe(
        ofType(OverviewApiActions.librarySaved),
        tap(({ liked }: { liked: boolean }) => {
          snackbarService.success(liked ? OVERVIEW_MESSAGES.added : OVERVIEW_MESSAGES.removed);
        }),
      ),
      actions$.pipe(
        ofType(OverviewPageActions.trackReported),
        tap(() => {
          snackbarService.success(OVERVIEW_MESSAGES.reported);
        }),
      ),
      actions$.pipe(
        ofType(OverviewApiActions.librarySaveFailed),
        tap(() => {
          snackbarService.error(OVERVIEW_MESSAGES.likeFailed);
        }),
      ),
    );
  },
  { functional: true, dispatch: false },
);
