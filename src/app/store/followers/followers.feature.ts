import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { Constants } from '../../core/constants/constants';
import { SortDirectionEnum } from '../../core/enums/sort-direction.enum';
import { FollowersEmptyStateEnum } from '../../features/enums/followers-empty-state.enum';
import {
  DEFAULT_FOLLOWERS_SORT,
  FOLLOWERS_FIRST_SORT_DIRECTION,
} from '../../features/constants/followers.constant';
import {
  DEFAULT_UPLOADS_PAGE_SIZE,
  MY_UPLOADS_VISIBLE_PAGES,
} from '../../features/constants/my-uploads.constant';
import { totalPages, visiblePages } from '../../shared/helpers/pagination/pagination.helpers';
import { MainLayoutActions } from '../ui/main-layout.actions';
import { FollowersPageActions } from '../ui/followers-page.actions';
import { FollowersApiActions } from './followers.actions';

import type { FollowersSortEnum } from '../../core/enums/followers-sort.enum';
import type { IFollower, IFollowersQuery } from '../../core/models/follower.model';
import type { IPage } from '../../core/models/page.model';
import type { IFollowerRow } from '../../features/models/follower-row.model';

export interface IFollowersState {
  followers: readonly IFollower[] | null;
  totalElements: number;
  search: string;
  sort: FollowersSortEnum;
  direction: SortDirectionEnum;
  page: number;
  pageSize: number;
  isLoading: boolean;
  hasLoadFailed: boolean;
  avatars: Readonly<Record<string, string>>;
  pendingFollows: readonly string[];
}

export const initialFollowersState: IFollowersState = {
  followers: null,
  totalElements: Constants.ZERO,
  search: Constants.EMPTY_STRING,
  sort: DEFAULT_FOLLOWERS_SORT,
  direction: FOLLOWERS_FIRST_SORT_DIRECTION[DEFAULT_FOLLOWERS_SORT],
  page: Constants.ZERO,
  pageSize: DEFAULT_UPLOADS_PAGE_SIZE,
  isLoading: false,
  hasLoadFailed: false,
  avatars: {},
  pendingFollows: [],
};

function nextDirection(state: IFollowersState, sort: FollowersSortEnum): SortDirectionEnum {
  if (state.sort !== sort) {
    return FOLLOWERS_FIRST_SORT_DIRECTION[sort];
  }

  return state.direction === SortDirectionEnum.ASC ? SortDirectionEnum.DESC : SortDirectionEnum.ASC;
}

function loading(state: IFollowersState, changes: Partial<IFollowersState>): IFollowersState {
  return { ...state, ...changes, isLoading: true, hasLoadFailed: false };
}

function avatarsOf(
  avatars: Readonly<Record<string, string>>,
  followers: readonly IFollower[],
): Readonly<Record<string, string>> {
  return Object.fromEntries(
    followers.flatMap((follower: IFollower): [string, string][] => {
      const url: string | undefined = avatars[follower.publicId];

      return url && follower.avatarUrl ? [[follower.publicId, url]] : [];
    }),
  );
}

function withoutPending(state: IFollowersState, publicId: string): readonly string[] {
  return state.pendingFollows.filter((pending: string) => pending !== publicId);
}

export const followersFeature = createFeature({
  name: 'followers',
  reducer: createReducer(
    initialFollowersState,
    on(
      FollowersPageActions.opened,
      (state: IFollowersState, { pageSize }: { pageSize: number | null }): IFollowersState =>
        loading(state, { pageSize: pageSize ?? state.pageSize }),
    ),
    on(
      FollowersPageActions.retryClicked,
      (state: IFollowersState): IFollowersState => loading(state, {}),
    ),
    on(
      FollowersPageActions.searchChanged,
      (state: IFollowersState, { search }: { search: string }): IFollowersState =>
        loading(state, { search: search, page: Constants.ZERO }),
    ),
    on(
      FollowersPageActions.searchReset,
      (state: IFollowersState): IFollowersState =>
        loading(state, { search: Constants.EMPTY_STRING, page: Constants.ZERO }),
    ),
    on(
      FollowersPageActions.sortSelected,
      (state: IFollowersState, { sort }: { sort: FollowersSortEnum }): IFollowersState =>
        loading(state, { sort: sort, direction: nextDirection(state, sort), page: Constants.ZERO }),
    ),
    on(
      FollowersPageActions.pageSizeSelected,
      (state: IFollowersState, { size }: { size: number }): IFollowersState =>
        loading(state, { pageSize: size, page: Constants.ZERO }),
    ),
    on(
      FollowersPageActions.pageSelected,
      (state: IFollowersState, { page }: { page: number }): IFollowersState =>
        loading(state, { page: page }),
    ),
    on(
      FollowersApiActions.followersLoaded,
      (state: IFollowersState, { page }: { page: IPage<IFollower> }): IFollowersState => ({
        ...state,
        followers: page.items,
        totalElements: page.totalElements,
        page: page.page,
        isLoading: false,
        hasLoadFailed: false,
        avatars: avatarsOf(state.avatars, page.items),
      }),
    ),
    on(
      FollowersApiActions.followersLoadFailed,
      (state: IFollowersState): IFollowersState => ({
        ...state,
        isLoading: false,
        hasLoadFailed: true,
      }),
    ),
    on(
      FollowersApiActions.avatarLoaded,
      (
        state: IFollowersState,
        { publicId, url }: { publicId: string; url: string },
      ): IFollowersState => ({
        ...state,
        avatars: { ...state.avatars, [publicId]: url },
      }),
    ),
    on(
      FollowersPageActions.followClicked,
      FollowersPageActions.unfollowClicked,
      (state: IFollowersState, { publicId }: { publicId: string }): IFollowersState => ({
        ...state,
        pendingFollows: [...withoutPending(state, publicId), publicId],
      }),
    ),
    on(
      FollowersApiActions.followSaved,
      (
        state: IFollowersState,
        { publicId, following }: { publicId: string; following: boolean },
      ): IFollowersState => ({
        ...state,
        followers:
          state.followers?.map(
            (follower: IFollower): IFollower =>
              follower.publicId === publicId ? { ...follower, following: following } : follower,
          ) ?? null,
        pendingFollows: withoutPending(state, publicId),
      }),
    ),
    on(
      FollowersApiActions.followFailed,
      (state: IFollowersState, { publicId }: { publicId: string }): IFollowersState => ({
        ...state,
        pendingFollows: withoutPending(state, publicId),
      }),
    ),
    on(MainLayoutActions.closed, (): IFollowersState => initialFollowersState),
  ),
  extraSelectors: ({
    selectFollowers,
    selectTotalElements,
    selectSearch,
    selectSort,
    selectDirection,
    selectPage,
    selectPageSize,
    selectHasLoadFailed,
    selectAvatars,
    selectPendingFollows,
  }) => {
    const selectTrimmedSearch = createSelector(selectSearch, (search: string): string =>
      search.trim(),
    );

    const selectTotalPages = createSelector(
      selectTotalElements,
      selectPageSize,
      (total: number, pageSize: number): number => totalPages(total, pageSize),
    );

    return {
      selectQuery: createSelector(
        selectTrimmedSearch,
        selectSort,
        selectDirection,
        selectPage,
        selectPageSize,
        (
          search: string,
          sort: FollowersSortEnum,
          direction: SortDirectionEnum,
          page: number,
          pageSize: number,
        ): IFollowersQuery => ({
          search: search,
          sort: sort,
          direction: direction,
          page: page,
          size: pageSize,
        }),
      ),
      selectRows: createSelector(
        selectFollowers,
        selectAvatars,
        selectPendingFollows,
        selectPage,
        selectPageSize,
        (
          followers: readonly IFollower[] | null,
          avatars: Readonly<Record<string, string>>,
          pending: readonly string[],
          page: number,
          pageSize: number,
        ): readonly IFollowerRow[] | null =>
          followers?.map(
            (follower: IFollower, index: number): IFollowerRow => ({
              ...follower,
              position: page * pageSize + index + Constants.ONE,
              avatarSrc: avatars[follower.publicId] ?? null,
              isFollowPending: pending.includes(follower.publicId),
            }),
          ) ?? null,
      ),
      selectTotalPages: selectTotalPages,
      selectVisiblePages: createSelector(
        selectPage,
        selectTotalPages,
        (page: number, total: number): number[] =>
          visiblePages(page, total, MY_UPLOADS_VISIBLE_PAGES),
      ),
      selectRangeStart: createSelector(
        selectFollowers,
        selectPage,
        selectPageSize,
        (followers: readonly IFollower[] | null, page: number, pageSize: number): number =>
          followers?.length ? page * pageSize + Constants.ONE : Constants.ZERO,
      ),
      selectRangeEnd: createSelector(
        selectFollowers,
        selectPage,
        selectPageSize,
        (followers: readonly IFollower[] | null, page: number, pageSize: number): number =>
          page * pageSize + (followers?.length ?? Constants.ZERO),
      ),
      selectEmptyState: createSelector(
        selectFollowers,
        selectHasLoadFailed,
        selectTrimmedSearch,
        (
          followers: readonly IFollower[] | null,
          hasLoadFailed: boolean,
          search: string,
        ): FollowersEmptyStateEnum | null => {
          if (hasLoadFailed) {
            return FollowersEmptyStateEnum.LOAD_FAILED;
          }

          if (followers === null || followers.length > Constants.ZERO) {
            return null;
          }

          return search
            ? FollowersEmptyStateEnum.NO_SEARCH_MATCH
            : FollowersEmptyStateEnum.NO_FOLLOWERS;
        },
      ),
    };
  },
});
