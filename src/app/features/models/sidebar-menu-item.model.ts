import type { SidebarMenuItemType } from '../../core/types/sidebar-menu-item.type';
import type { TranslationKey } from '../../core/types/translation.type';
import type { IconName } from '../../core/types/icon-name.type';

export interface ISidebarMenuItem {
  id: SidebarMenuItemType;
  label: TranslationKey;
  icon: IconName;
  link: SidebarMenuItemType;
}
