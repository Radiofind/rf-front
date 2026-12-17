import { createActionGroup, props } from '@ngrx/store';

import type { AccountType } from '../../core/types/account-type.type';

export const OnboardingModalActions = createActionGroup({
  source: 'Onboarding Modal',
  events: {
    Completed: props<{ accountType: AccountType }>(),
  },
});
