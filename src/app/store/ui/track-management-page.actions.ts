import { createActionGroup, emptyProps, props } from '@ngrx/store';

import type { ModerationTrackSortEnum } from '../../core/enums/moderation-track-sort.enum';
import type { IRejectTrackData } from '../../core/models/moderation.model';
import type { TrackStatus } from '../../core/types/track-status.type';

export const TrackManagementPageActions = createActionGroup({
  source: 'Track Management Page',
  events: {
    Opened: props<{ trackId: number | null }>(),
    'Status Selected': props<{ status: TrackStatus | null }>(),
    'Search Changed': props<{ search: string }>(),
    'Genre Selected': props<{ genre: string | null }>(),
    'Sort Selected': props<{ sort: ModerationTrackSortEnum }>(),
    'Page Selected': props<{ page: number }>(),
    'Page Size Selected': props<{ size: number }>(),
    'Retry Clicked': emptyProps(),
    'Track Selected': props<{ trackId: number }>(),
    'Review Closed': emptyProps(),
    'Details Retry Clicked': emptyProps(),
    'Approve Clicked': props<{ trackId: number; comment: string | null }>(),
    'Reject Confirmed': props<{ trackId: number; decision: IRejectTrackData }>(),
  },
});
