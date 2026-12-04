import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { authFeature } from '../../../store/auth/auth.feature';
import { RoleEnum } from '../../enums/role.enum';
import { Links } from '../../constants/links';

import type { CanActivateFn, UrlTree } from '@angular/router';

export function roleGuard(role: RoleEnum): CanActivateFn {
  return (): boolean | UrlTree => {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) {
      return true;
    }

    const currentRole: RoleEnum = inject(Store).selectSignal(authFeature.selectRole)();

    return currentRole === role || inject(Router).createUrlTree([Links.NOT_FOUND_URL]);
  };
}

export const userOnlyGuard: CanActivateFn = roleGuard(RoleEnum.USER);

export const adminOnlyGuard: CanActivateFn = roleGuard(RoleEnum.ADMIN);
