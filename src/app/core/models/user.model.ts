import type { AccountType } from '../types/account-type.type';
import type { ArtistTypeRequest } from '../types/artist-type-request.type';

export interface IUserEndpoints {
  users: string;
  me: string;
  profile: string;
  avatar: string;
  settings: string;
  general: string;
  activities: string;
  notifications: string;
  unreadCount: string;
  readAll: string;
  tracks: string;
  library: string;
  statistics: string;
  security: string;
  twoFactor: string;
  backupCodes: string;
  enrollment: string;
  confirm: string;
  follow: string;
  followers: string;
  onboarding: string;
}

export interface ICurrentUser {
  name: string;
  surname: string;
  email: string;
  avatarUrl: string | null;
  accountType: AccountType | null;
  onboardingCompleted: boolean;
}

export interface IUserProfileData {
  name: string;
  surname: string;
  email: string;
  recoveryEmail: string | null;
  dateOfBirth: string;
  accountType: AccountType | null;
  artistType: ArtistTypeRequest | null;
  artistName: string | null;
  description: string | null;
  shortDescription: string | null;
  socialLinks: ISocialLinksData | null;
  mainGenres: string[];
  additionalGenres: string[];
  registeredAt: string;
  avatarUrl: string | null;
  uploadsCount: number;
  followersCount: number;
  likesCount: number;
}

export interface IUpdateProfileData {
  name: string;
  surname: string;
  email: string;
  recoveryEmail: string | null;
  artistType: ArtistTypeRequest | null;
  artistName: string | null;
  description: string | null;
  shortDescription: string | null;
  socialLinks: ISocialLinksData | null;
  mainGenres: string[];
  additionalGenres: string[];
}

export interface ISocialLinksData {
  telegram: string | null;
  instagram: string | null;
  youtube: string | null;
  facebook: string | null;
  spotify: string | null;
  appleMusic: string | null;
  soundcloud: string | null;
  bandcamp: string | null;
  icloud: string | null;
  tiktok: string | null;
}

export interface IUpdatedProfileData {
  profile: IUserProfileData;
  emailChanged: boolean;
  requiresReauthentication: boolean;
}

export interface IAvatarResponse {
  avatarUrl: string;
}
