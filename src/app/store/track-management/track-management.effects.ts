import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { concatLatestFrom } from '@ngrx/operators';
import {
  catchError,
  debounceTime,
  EMPTY,
  exhaustMap,
  filter,
  map,
  merge,
  of,
  switchMap,
  tap,
} from 'rxjs';
import { Constants } from '../../core/constants/constants';
import { ModerationService } from '../../features/services/moderation-service/moderation.service';
import {
  MODERATION_MESSAGES,
  MODERATION_SEARCH_DEBOUNCE_MS,
} from '../../features/constants/moderation.constant';
import { SnackbarService } from '../../shared/services/snackbar-service/snackbar.service';
import { untilLayoutClosed } from '../shared/session.operators';
import { TrackManagementPageActions } from '../ui/track-management-page.actions';
import { TrackManagementApiActions } from './track-management.actions';
import { trackManagementFeature } from './track-management.feature';

import type { Action } from '@ngrx/store';
import type { Observable } from 'rxjs';
import type { IPage } from '../../core/models/page.model';
import type {
  IModerationOverview,
  IModerationTrack,
  IModerationTrackDetails,
  IModerationTrackQuery,
  IRejectTrackData,
} from '../../core/models/moderation.model';
import type { TranslationKey } from '../../core/types/translation.type';

function decisionFailure(error: unknown): Action {
  return TrackManagementApiActions.decisionFailed({
    message:
      error instanceof HttpErrorResponse && error.status === Constants.HTTP_CONFLICT_STATUS
        ? MODERATION_MESSAGES.alreadyDecided
        : MODERATION_MESSAGES.decisionFailed,
  });
}

export const loadModerationTracks = createEffect(
  (
    actions$: Actions = inject(Actions),
    store: Store = inject(Store),
    moderationService: ModerationService = inject(ModerationService),
    platformId: object = inject(PLATFORM_ID),
  ) => {
    const immediate$ = actions$.pipe(
      ofType(
        TrackManagementPageActions.opened,
        TrackManagementPageActions.statusSelected,
        TrackManagementPageActions.genreSelected,
        TrackManagementPageActions.sortSelected,
        TrackManagementPageActions.pageSelected,
        TrackManagementPageActions.pageSizeSelected,
        TrackManagementPageActions.retryClicked,
        TrackManagementApiActions.decisionSaved,
        TrackManagementApiActions.decisionFailed,
      ),
    );
    const typed$ = actions$.pipe(
      ofType(TrackManagementPageActions.searchChanged),
      debounceTime(MODERATION_SEARCH_DEBOUNCE_MS),
    );

    return merge(immediate$, typed$).pipe(
      filter(() => isPlatformBrowser(platformId)),
      concatLatestFrom(() => store.select(trackManagementFeature.selectQuery)),
      switchMap(([, query]: [Action, IModerationTrackQuery]) =>
        moderationService.getTracks(query).pipe(
          map((page: IPage<IModerationTrack>) =>
            TrackManagementApiActions.tracksLoaded({ page: page }),
          ),
          catchError(() => of(TrackManagementApiActions.tracksLoadFailed())),
          untilLayoutClosed(actions$),
        ),
      ),
    );
  },
  { functional: true },
);

export const loadModerationOverview = createEffect(
  (
    actions$: Actions = inject(Actions),
    moderationService: ModerationService = inject(ModerationService),
    platformId: object = inject(PLATFORM_ID),
  ) => {
    return actions$.pipe(
      ofType(
        TrackManagementPageActions.opened,
        TrackManagementPageActions.retryClicked,
        TrackManagementApiActions.decisionSaved,
        TrackManagementApiActions.decisionFailed,
      ),
      filter(() => isPlatformBrowser(platformId)),
      switchMap(() =>
        moderationService.getOverview().pipe(
          map((overview: IModerationOverview) =>
            TrackManagementApiActions.overviewLoaded({ overview: overview }),
          ),
          catchError(() => EMPTY),
          untilLayoutClosed(actions$),
        ),
      ),
    );
  },
  { functional: true },
);

export const loadModerationDetails = createEffect(
  (
    actions$: Actions = inject(Actions),
    store: Store = inject(Store),
    moderationService: ModerationService = inject(ModerationService),
    platformId: object = inject(PLATFORM_ID),
  ) => {
    return actions$.pipe(
      ofType(
        TrackManagementPageActions.opened,
        TrackManagementPageActions.trackSelected,
        TrackManagementPageActions.detailsRetryClicked,
        TrackManagementApiActions.decisionSaved,
        TrackManagementApiActions.decisionFailed,
      ),
      filter(() => isPlatformBrowser(platformId)),
      concatLatestFrom(() => store.select(trackManagementFeature.selectSelectedTrackId)),
      filter((pair: [Action, number | null]): pair is [Action, number] => pair[1] !== null),
      switchMap(([, trackId]: [Action, number]) =>
        moderationService.getDetails(trackId).pipe(
          map((details: IModerationTrackDetails) =>
            TrackManagementApiActions.detailsLoaded({ details: details }),
          ),
          catchError(() => of(TrackManagementApiActions.detailsLoadFailed())),
          untilLayoutClosed(actions$),
        ),
      ),
    );
  },
  { functional: true },
);

export const approveTrack = createEffect(
  (
    actions$: Actions = inject(Actions),
    moderationService: ModerationService = inject(ModerationService),
  ) => {
    return actions$.pipe(
      ofType(TrackManagementPageActions.approveClicked),
      exhaustMap(({ trackId, comment }: { trackId: number; comment: string | null }) =>
        moderationService.approve(trackId, { comment: comment }).pipe(
          map(() =>
            TrackManagementApiActions.decisionSaved({ message: MODERATION_MESSAGES.approved }),
          ),
          catchError((error: unknown) => of(decisionFailure(error))),
        ),
      ),
    );
  },
  { functional: true },
);

export const rejectTrack = createEffect(
  (
    actions$: Actions = inject(Actions),
    moderationService: ModerationService = inject(ModerationService),
  ) => {
    return actions$.pipe(
      ofType(TrackManagementPageActions.rejectConfirmed),
      exhaustMap(({ trackId, decision }: { trackId: number; decision: IRejectTrackData }) =>
        moderationService.reject(trackId, decision).pipe(
          map(() =>
            TrackManagementApiActions.decisionSaved({ message: MODERATION_MESSAGES.rejected }),
          ),
          catchError((error: unknown) => of(decisionFailure(error))),
        ),
      ),
    );
  },
  { functional: true },
);

export const reportDecisionOutcome = createEffect(
  (
    actions$: Actions = inject(Actions),
    snackbarService: SnackbarService = inject(SnackbarService),
  ): Observable<unknown> => {
    return merge(
      actions$.pipe(
        ofType(TrackManagementApiActions.decisionSaved),
        tap(({ message }: { message: TranslationKey }) => {
          snackbarService.success(message);
        }),
      ),
      actions$.pipe(
        ofType(TrackManagementApiActions.decisionFailed),
        tap(({ message }: { message: TranslationKey }) => {
          snackbarService.error(message);
        }),
      ),
    );
  },
  { functional: true, dispatch: false },
);
