import { createActionGroup, emptyProps, props } from '@ngrx/store';

import type { IPage } from '../../core/models/page.model';
import type { ITrack } from '../../core/models/track.model';

export const OverviewApiActions = createActionGroup({
  source: 'Overview API',
  events: {
    'Catalog Loaded': props<{ page: IPage<ITrack> }>(),
    'Catalog Load Failed': emptyProps(),
    'Library Saved': props<{ trackId: number; liked: boolean }>(),
    'Library Save Failed': emptyProps(),
  },
});
