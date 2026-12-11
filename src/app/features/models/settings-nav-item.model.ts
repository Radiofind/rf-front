import type { TranslationKey } from '../../core/types/translation.type';
import type { IconName } from '../../core/types/icon-name.type';

export interface ISettingsNavItem {
  label: TranslationKey;
  icon: IconName;
  link: string;
}
