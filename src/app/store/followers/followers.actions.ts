import { createActionGroup, emptyProps, props } from '@ngrx/store';

import type { IFollower } from '../../core/models/follower.model';
import type { IPage } from '../../core/models/page.model';

export const FollowersApiActions = createActionGroup({
  source: 'Followers API',
  events: {
    'Followers Loaded': props<{ page: IPage<IFollower> }>(),
    'Followers Load Failed': emptyProps(),
    'Avatar Loaded': props<{ publicId: string; url: string }>(),
    'Follow Saved': props<{ publicId: string; following: boolean }>(),
    'Follow Failed': props<{ publicId: string }>(),
  },
});
