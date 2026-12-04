import { createActionGroup, emptyProps, props } from '@ngrx/store';

import type { IPage } from '../../core/models/page.model';
import type {
  IModerationOverview,
  IModerationTrack,
  IModerationTrackDetails,
} from '../../core/models/moderation.model';
import type { TranslationKey } from '../../core/types/translation.type';

export const TrackManagementApiActions = createActionGroup({
  source: 'Track Management API',
  events: {
    'Tracks Loaded': props<{ page: IPage<IModerationTrack> }>(),
    'Tracks Load Failed': emptyProps(),
    'Overview Loaded': props<{ overview: IModerationOverview }>(),
    'Details Loaded': props<{ details: IModerationTrackDetails }>(),
    'Details Load Failed': emptyProps(),
    'Decision Saved': props<{ message: TranslationKey }>(),
    'Decision Failed': props<{ message: TranslationKey }>(),
  },
});
