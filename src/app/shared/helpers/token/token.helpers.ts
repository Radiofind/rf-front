import { jwtDecode } from 'jwt-decode';
import { Constants } from '../../../core/constants/constants';
import { RoleEnum } from '../../../core/enums/role.enum';

import type { IJwtPayload } from '../../../core/models/auth.model';

export function isTokenValid(token: string | null, now: number): boolean {
  if (!token) {
    return false;
  }

  try {
    return jwtDecode<IJwtPayload>(token).exp * Constants.MILLISECONDS_IN_ONE_SECOND > now;
  } catch {
    return false;
  }
}

export function roleOf(token: string | null): RoleEnum {
  if (!token) {
    return RoleEnum.USER;
  }

  try {
    return jwtDecode<IJwtPayload>(token).role === RoleEnum.ADMIN ? RoleEnum.ADMIN : RoleEnum.USER;
  } catch {
    return RoleEnum.USER;
  }
}
