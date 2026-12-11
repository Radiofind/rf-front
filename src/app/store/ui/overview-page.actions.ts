import { createActionGroup, emptyProps, props } from '@ngrx/store';

import type { CatalogSortEnum } from '../../core/enums/catalog-sort.enum';
import type { IPlayerTrack } from '../../core/models/player.model';

export const OverviewPageActions = createActionGroup({
  source: 'Overview Page',
  events: {
    Opened: props<{ pageSize: number | null }>(),
    'Search Changed': props<{ search: string }>(),
    'Search Reset': emptyProps(),
    'Sort Selected': props<{ sort: CatalogSortEnum }>(),
    'Page Selected': props<{ page: number }>(),
    'Page Size Selected': props<{ size: number }>(),
    'Retry Clicked': emptyProps(),
    'Track Played': props<{ queue: readonly IPlayerTrack[]; startIndex: number }>(),
    'Playback Toggled': emptyProps(),
    'Library Toggled': props<{ trackId: number; liked: boolean }>(),
    'Track Reported': emptyProps(),
  },
});
