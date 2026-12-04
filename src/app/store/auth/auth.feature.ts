import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { RoleEnum } from '../../core/enums/role.enum';
import { roleOf } from '../../shared/helpers/token/token.helpers';
import { AuthFormActions } from '../ui/auth-form.actions';
import { TwoFactorModalActions } from '../ui/two-factor-modal.actions';
import { signOutActions, TokenStorageActions } from './auth.actions';

export interface IAuthState {
  token: string | null;
}

export const initialAuthState: IAuthState = {
  token: null,
};

export const authFeature = createFeature({
  name: 'auth',
  reducer: createReducer(
    initialAuthState,
    on(
      AuthFormActions.registered,
      TwoFactorModalActions.verified,
      TokenStorageActions.tokenChanged,
      (state: IAuthState, { token }: { token: string | null }): IAuthState => ({
        ...state,
        token: token,
      }),
    ),
    on(...signOutActions, (state: IAuthState): IAuthState => ({ ...state, token: null })),
  ),
  extraSelectors: ({ selectToken }) => {
    const selectRole = createSelector(
      selectToken,
      (token: string | null): RoleEnum => roleOf(token),
    );

    return {
      selectRole: selectRole,
      selectIsAdmin: createSelector(
        selectRole,
        (role: RoleEnum): boolean => role === RoleEnum.ADMIN,
      ),
    };
  },
});
