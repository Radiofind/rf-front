import type { FollowersSortEnum } from '../enums/followers-sort.enum';
import type { SortDirectionEnum } from '../enums/sort-direction.enum';

export interface IFollower {
  publicId: string;
  displayName: string;
  avatarUrl: string | null;
  shortDescription: string | null;
  genres: string[];
  followedAt: string;
  following: boolean;
  canFollow: boolean;
}

export interface IFollowersQuery {
  search: string;
  sort: FollowersSortEnum;
  direction: SortDirectionEnum;
  page: number;
  size: number;
}
