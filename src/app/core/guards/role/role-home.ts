import { Links } from '../../constants/links';
import { RoleEnum } from '../../enums/role.enum';

export function homeUrlOf(role: RoleEnum): string {
  return role === RoleEnum.ADMIN ? Links.TRACK_MANAGEMENT_URL : Links.MEDIA_LIBRARY_URL;
}
