import { createActionGroup, emptyProps } from '@ngrx/store';

export const TrackAvailabilityActions = createActionGroup({
  source: 'Track Availability',
  events: {
    'Track Unavailable': emptyProps(),
  },
});
