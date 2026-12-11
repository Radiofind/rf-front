import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { tap } from 'rxjs';
import { MEDIA_LIBRARY_MESSAGES } from '../../features/constants/media-library.constant';
import { SnackbarService } from '../../shared/services/snackbar-service/snackbar.service';
import { TrackAvailabilityActions } from './track-availability.actions';

export const reportUnavailableTrack = createEffect(
  (
    actions$: Actions = inject(Actions),
    snackbarService: SnackbarService = inject(SnackbarService),
  ) => {
    return actions$.pipe(
      ofType(TrackAvailabilityActions.trackUnavailable),
      tap(() => {
        snackbarService.error(MEDIA_LIBRARY_MESSAGES.unavailable);
      }),
    );
  },
  { functional: true, dispatch: false },
);
