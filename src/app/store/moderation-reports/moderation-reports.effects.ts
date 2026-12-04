import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { concatLatestFrom } from '@ngrx/operators';
import { catchError, concatMap, filter, map, merge, of, switchMap, tap } from 'rxjs';
import { ModerationService } from '../../features/services/moderation-service/moderation.service';
import { MODERATION_MESSAGES } from '../../features/constants/moderation.constant';
import { SnackbarService } from '../../shared/services/snackbar-service/snackbar.service';
import { untilLayoutClosed } from '../shared/session.operators';
import { ModerationReportsPageActions } from '../ui/moderation-reports-page.actions';
import { ModerationReportsApiActions } from './moderation-reports.actions';
import { moderationReportsFeature } from './moderation-reports.feature';

import type { Action } from '@ngrx/store';
import type { Observable } from 'rxjs';
import type { IPage } from '../../core/models/page.model';
import type { IModerationReport } from '../../core/models/moderation.model';
import type { IModerationReportsState } from './moderation-reports.feature';

export const loadModerationReports = createEffect(
  (
    actions$: Actions = inject(Actions),
    store: Store = inject(Store),
    moderationService: ModerationService = inject(ModerationService),
    platformId: object = inject(PLATFORM_ID),
  ) => {
    return actions$.pipe(
      ofType(
        ModerationReportsPageActions.opened,
        ModerationReportsPageActions.statusSelected,
        ModerationReportsPageActions.pageSelected,
        ModerationReportsPageActions.pageSizeSelected,
        ModerationReportsPageActions.retryClicked,
        ModerationReportsApiActions.reportDismissed,
      ),
      filter(() => isPlatformBrowser(platformId)),
      concatLatestFrom(() => store.select(moderationReportsFeature.selectModerationReportsState)),
      switchMap(([, state]: [Action, IModerationReportsState]) =>
        moderationService.getReports(state.status, state.page, state.pageSize).pipe(
          map((page: IPage<IModerationReport>) =>
            ModerationReportsApiActions.reportsLoaded({ page: page }),
          ),
          catchError(() => of(ModerationReportsApiActions.reportsLoadFailed())),
          untilLayoutClosed(actions$),
        ),
      ),
    );
  },
  { functional: true },
);

export const dismissReport = createEffect(
  (
    actions$: Actions = inject(Actions),
    moderationService: ModerationService = inject(ModerationService),
  ) => {
    return actions$.pipe(
      ofType(ModerationReportsPageActions.dismissConfirmed),
      concatMap(({ reportId }: { reportId: number }) =>
        moderationService.dismissReport(reportId).pipe(
          map(() => ModerationReportsApiActions.reportDismissed()),
          catchError(() => of(ModerationReportsApiActions.dismissFailed())),
        ),
      ),
    );
  },
  { functional: true },
);

export const reportDismissOutcome = createEffect(
  (
    actions$: Actions = inject(Actions),
    snackbarService: SnackbarService = inject(SnackbarService),
  ): Observable<unknown> => {
    return merge(
      actions$.pipe(
        ofType(ModerationReportsApiActions.reportDismissed),
        tap(() => {
          snackbarService.success(MODERATION_MESSAGES.reportDismissed);
        }),
      ),
      actions$.pipe(
        ofType(ModerationReportsApiActions.dismissFailed),
        tap(() => {
          snackbarService.error(MODERATION_MESSAGES.reportActionFailed);
        }),
      ),
    );
  },
  { functional: true, dispatch: false },
);
