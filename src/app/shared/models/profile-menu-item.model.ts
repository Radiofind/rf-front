import type { ProfileMenuItemType } from '../../core/types/profile-menu-item.type';
import type { TranslationKey } from '../../core/types/translation.type';
import type { IconName } from '../../core/types/icon-name.type';

export interface IProfileMenuItem {
  id: ProfileMenuItemType;
  label: TranslationKey;
  icon: IconName;
  additionalClass: string;
  visibilityClass: string;
}
