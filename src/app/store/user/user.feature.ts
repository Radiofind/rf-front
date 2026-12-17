import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { Constants } from '../../core/constants/constants';
import { EditProfilePageActions } from '../ui/edit-profile-page.actions';
import { MainLayoutActions } from '../ui/main-layout.actions';
import { OnboardingModalActions } from '../ui/onboarding-modal.actions';
import { UserApiActions } from './user.actions';

import type { ICurrentUser, IUserProfileData } from '../../core/models/user.model';
import type { AccountType } from '../../core/types/account-type.type';

export interface IUserState {
  currentUser: ICurrentUser | null;
}

export const initialUserState: IUserState = {
  currentUser: null,
};

export const userFeature = createFeature({
  name: 'user',
  reducer: createReducer(
    initialUserState,
    on(
      UserApiActions.currentUserLoaded,
      (state: IUserState, { user }: { user: ICurrentUser }): IUserState => ({
        ...state,
        currentUser: user,
      }),
    ),
    on(
      EditProfilePageActions.profileSaved,
      (state: IUserState, { profile }: { profile: IUserProfileData }): IUserState => ({
        ...state,
        currentUser: {
          accountType: state.currentUser?.accountType ?? null,
          onboardingCompleted: state.currentUser?.onboardingCompleted ?? true,
          name: profile.name,
          surname: profile.surname,
          email: profile.email,
          avatarUrl: profile.avatarUrl,
        },
      }),
    ),
    on(
      OnboardingModalActions.completed,
      (state: IUserState, { accountType }: { accountType: AccountType }): IUserState => ({
        ...state,
        currentUser: state.currentUser && {
          ...state.currentUser,
          accountType: accountType,
          onboardingCompleted: true,
        },
      }),
    ),
    on(MainLayoutActions.closed, (): IUserState => initialUserState),
  ),
  extraSelectors: ({ selectCurrentUser }) => ({
    selectFullName: createSelector(selectCurrentUser, (user: ICurrentUser | null): string =>
      user ? user.name + Constants.EMPTY_SPACE_STRING + user.surname : Constants.EMPTY_STRING,
    ),
    selectNeedsOnboarding: createSelector(
      selectCurrentUser,
      (user: ICurrentUser | null): boolean => !!user && !user.onboardingCompleted,
    ),
    selectEmail: createSelector(
      selectCurrentUser,
      (user: ICurrentUser | null): string => user?.email ?? Constants.EMPTY_STRING,
    ),
  }),
});
