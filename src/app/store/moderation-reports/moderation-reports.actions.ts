import { createActionGroup, emptyProps, props } from '@ngrx/store';

import type { IPage } from '../../core/models/page.model';
import type { IModerationReport } from '../../core/models/moderation.model';

export const ModerationReportsApiActions = createActionGroup({
  source: 'Moderation Reports API',
  events: {
    'Reports Loaded': props<{ page: IPage<IModerationReport> }>(),
    'Reports Load Failed': emptyProps(),
    'Report Dismissed': emptyProps(),
    'Dismiss Failed': emptyProps(),
  },
});
