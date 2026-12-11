import { SidebarMenuItemEnum } from '../../core/enums/sidebar-menu-item.enum';

import type { ISidebarMenuItem } from '../models/sidebar-menu-item.model';

const OVERVIEW_ITEM: ISidebarMenuItem = {
  id: SidebarMenuItemEnum.OVERVIEW,
  label: 'sidebar.overview',
  iconClass: 'bx bx-compass',
  link: SidebarMenuItemEnum.OVERVIEW,
};

const FOLLOWERS_ITEM: ISidebarMenuItem = {
  id: SidebarMenuItemEnum.FOLLOWERS,
  label: 'sidebar.followers',
  iconClass: 'bx bx-group',
  link: SidebarMenuItemEnum.FOLLOWERS,
};

const MEDIA_LIBRARY_ITEM: ISidebarMenuItem = {
  id: SidebarMenuItemEnum.MEDIA_LIBRARY,
  label: 'sidebar.mediaLibrary',
  iconClass: 'bx bx-music-library',
  link: SidebarMenuItemEnum.MEDIA_LIBRARY,
};

const UPLOAD_TRACK_ITEM: ISidebarMenuItem = {
  id: SidebarMenuItemEnum.UPLOAD_TRACK,
  label: 'sidebar.uploadTrack',
  iconClass: 'bx bx-arrow-up-circle',
  link: SidebarMenuItemEnum.UPLOAD_TRACK,
};

const MY_UPLOADS_ITEM: ISidebarMenuItem = {
  id: SidebarMenuItemEnum.MY_UPLOADS,
  label: 'sidebar.myUploads',
  iconClass: 'bx bx-folder',
  link: SidebarMenuItemEnum.MY_UPLOADS,
};

const STATISTICS_ITEM: ISidebarMenuItem = {
  id: SidebarMenuItemEnum.STATISTICS,
  label: 'sidebar.statistics',
  iconClass: 'bx bx-bar-chart',
  link: SidebarMenuItemEnum.STATISTICS,
};

const SUPPORT_ITEM: ISidebarMenuItem = {
  id: SidebarMenuItemEnum.SUPPORT,
  label: 'sidebar.support',
  iconClass: 'bx bx-headphone',
  link: SidebarMenuItemEnum.SUPPORT,
};

const TRACK_MANAGEMENT_ITEM: ISidebarMenuItem = {
  id: SidebarMenuItemEnum.TRACK_MANAGEMENT,
  label: 'sidebar.trackManagement',
  iconClass: 'bx bx-checklist',
  link: SidebarMenuItemEnum.TRACK_MANAGEMENT,
};

const MODERATION_REPORTS_ITEM: ISidebarMenuItem = {
  id: SidebarMenuItemEnum.MODERATION_REPORTS,
  label: 'sidebar.moderationReports',
  iconClass: 'bx bx-flag',
  link: SidebarMenuItemEnum.MODERATION_REPORTS,
};

export const ADMIN_SIDEBAR_MENU_ITEMS: readonly ISidebarMenuItem[] = [
  TRACK_MANAGEMENT_ITEM,
  MODERATION_REPORTS_ITEM,
];

export const SIDEBAR_MENU_ITEMS: readonly ISidebarMenuItem[] = [
  OVERVIEW_ITEM,
  FOLLOWERS_ITEM,
  MEDIA_LIBRARY_ITEM,
  UPLOAD_TRACK_ITEM,
  MY_UPLOADS_ITEM,
  STATISTICS_ITEM,
  SUPPORT_ITEM,
];

export const MOBILE_SIDEBAR_MENU_ITEMS: readonly ISidebarMenuItem[] = [
  MY_UPLOADS_ITEM,
  UPLOAD_TRACK_ITEM,
  OVERVIEW_ITEM,
  FOLLOWERS_ITEM,
  MEDIA_LIBRARY_ITEM,
  STATISTICS_ITEM,
  SUPPORT_ITEM,
];
