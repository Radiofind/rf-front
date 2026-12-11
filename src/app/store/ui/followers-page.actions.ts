import { createActionGroup, emptyProps, props } from '@ngrx/store';

import type { FollowersSortEnum } from '../../core/enums/followers-sort.enum';

export const FollowersPageActions = createActionGroup({
  source: 'Followers Page',
  events: {
    Opened: props<{ pageSize: number | null }>(),
    'Search Changed': props<{ search: string }>(),
    'Search Reset': emptyProps(),
    'Sort Selected': props<{ sort: FollowersSortEnum }>(),
    'Page Selected': props<{ page: number }>(),
    'Page Size Selected': props<{ size: number }>(),
    'Retry Clicked': emptyProps(),
    'Follow Clicked': props<{ publicId: string }>(),
    'Unfollow Clicked': props<{ publicId: string }>(),
  },
});
