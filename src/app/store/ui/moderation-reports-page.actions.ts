import { createActionGroup, emptyProps, props } from '@ngrx/store';

import type { TrackReportStatusEnum } from '../../core/enums/track-report-status.enum';

export const ModerationReportsPageActions = createActionGroup({
  source: 'Moderation Reports Page',
  events: {
    Opened: emptyProps(),
    'Status Selected': props<{ status: TrackReportStatusEnum }>(),
    'Page Selected': props<{ page: number }>(),
    'Page Size Selected': props<{ size: number }>(),
    'Retry Clicked': emptyProps(),
    'Dismiss Confirmed': props<{ reportId: number }>(),
  },
});
