import { FollowersSortEnum } from '../../core/enums/followers-sort.enum';
import { SortDirectionEnum } from '../../core/enums/sort-direction.enum';

export const DEFAULT_FOLLOWERS_SORT: FollowersSortEnum = FollowersSortEnum.FOLLOWED;

export const FOLLOWERS_FIRST_SORT_DIRECTION: Readonly<
  Record<FollowersSortEnum, SortDirectionEnum>
> = {
  [FollowersSortEnum.FOLLOWED]: SortDirectionEnum.DESC,
  [FollowersSortEnum.NAME]: SortDirectionEnum.ASC,
};

export const FOLLOWER_VISIBLE_GENRES: number = 2;

export const FOLLOWER_AVATAR_DOWNLOADS: number = 4;
