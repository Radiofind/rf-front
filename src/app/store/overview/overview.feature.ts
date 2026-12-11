import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { Constants } from '../../core/constants/constants';
import { SortDirectionEnum } from '../../core/enums/sort-direction.enum';
import { OverviewEmptyStateEnum } from '../../features/enums/overview-empty-state.enum';
import {
  DEFAULT_OVERVIEW_SORT,
  OVERVIEW_FIRST_SORT_DIRECTION,
} from '../../features/constants/overview.constant';
import {
  DEFAULT_UPLOADS_PAGE_SIZE,
  MY_UPLOADS_VISIBLE_PAGES,
} from '../../features/constants/my-uploads.constant';
import { totalPages, visiblePages } from '../../shared/helpers/pagination/pagination.helpers';
import { PlayerApiActions } from '../player/player.actions';
import { withSavedLike } from '../shared/saved-like';
import { MainLayoutActions } from '../ui/main-layout.actions';
import { OverviewPageActions } from '../ui/overview-page.actions';
import { OverviewApiActions } from './overview.actions';

import type { CatalogSortEnum } from '../../core/enums/catalog-sort.enum';
import type { IPage } from '../../core/models/page.model';
import type { IPlayerTrack } from '../../core/models/player.model';
import type { ICatalogQuery, ITrack } from '../../core/models/track.model';

export interface IOverviewState {
  tracks: readonly ITrack[] | null;
  totalElements: number;
  search: string;
  sort: CatalogSortEnum;
  direction: SortDirectionEnum;
  page: number;
  pageSize: number;
  isLoading: boolean;
  hasLoadFailed: boolean;
}

export const initialOverviewState: IOverviewState = {
  tracks: null,
  totalElements: Constants.ZERO,
  search: Constants.EMPTY_STRING,
  sort: DEFAULT_OVERVIEW_SORT,
  direction: OVERVIEW_FIRST_SORT_DIRECTION[DEFAULT_OVERVIEW_SORT],
  page: Constants.ZERO,
  pageSize: DEFAULT_UPLOADS_PAGE_SIZE,
  isLoading: false,
  hasLoadFailed: false,
};

function nextDirection(state: IOverviewState, sort: CatalogSortEnum): SortDirectionEnum {
  if (state.sort !== sort) {
    return OVERVIEW_FIRST_SORT_DIRECTION[sort];
  }

  return state.direction === SortDirectionEnum.ASC ? SortDirectionEnum.DESC : SortDirectionEnum.ASC;
}

function loading(state: IOverviewState, changes: Partial<IOverviewState>): IOverviewState {
  return { ...state, ...changes, isLoading: true, hasLoadFailed: false };
}

export const overviewFeature = createFeature({
  name: 'overview',
  reducer: createReducer(
    initialOverviewState,
    on(
      OverviewPageActions.opened,
      (state: IOverviewState, { pageSize }: { pageSize: number | null }): IOverviewState =>
        loading(state, { pageSize: pageSize ?? state.pageSize }),
    ),
    on(
      OverviewPageActions.retryClicked,
      (state: IOverviewState): IOverviewState => loading(state, {}),
    ),
    on(
      OverviewPageActions.searchChanged,
      (state: IOverviewState, { search }: { search: string }): IOverviewState =>
        loading(state, { search: search, page: Constants.ZERO }),
    ),
    on(
      OverviewPageActions.searchReset,
      (state: IOverviewState): IOverviewState =>
        loading(state, { search: Constants.EMPTY_STRING, page: Constants.ZERO }),
    ),
    on(
      OverviewPageActions.sortSelected,
      (state: IOverviewState, { sort }: { sort: CatalogSortEnum }): IOverviewState =>
        loading(state, { sort: sort, direction: nextDirection(state, sort), page: Constants.ZERO }),
    ),
    on(
      OverviewPageActions.pageSizeSelected,
      (state: IOverviewState, { size }: { size: number }): IOverviewState =>
        loading(state, { pageSize: size, page: Constants.ZERO }),
    ),
    on(
      OverviewPageActions.pageSelected,
      (state: IOverviewState, { page }: { page: number }): IOverviewState =>
        loading(state, { page: page }),
    ),
    on(
      OverviewApiActions.catalogLoaded,
      (state: IOverviewState, { page }: { page: IPage<ITrack> }): IOverviewState => ({
        ...state,
        tracks: page.items,
        totalElements: page.totalElements,
        page: page.page,
        isLoading: false,
        hasLoadFailed: false,
      }),
    ),
    on(
      OverviewApiActions.catalogLoadFailed,
      (state: IOverviewState): IOverviewState => ({
        ...state,
        isLoading: false,
        hasLoadFailed: true,
      }),
    ),
    on(
      PlayerApiActions.likeSaved,
      (
        state: IOverviewState,
        { trackId, liked }: { trackId: number; liked: boolean },
      ): IOverviewState => ({
        ...state,
        tracks: state.tracks?.map((track: ITrack) => withSavedLike(track, trackId, liked)) ?? null,
      }),
    ),
    on(MainLayoutActions.closed, (): IOverviewState => initialOverviewState),
  ),
  extraSelectors: ({
    selectTracks,
    selectTotalElements,
    selectSearch,
    selectSort,
    selectDirection,
    selectPage,
    selectPageSize,
    selectHasLoadFailed,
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
      selectIsLoaded: createSelector(
        selectTracks,
        (tracks: readonly ITrack[] | null): boolean => tracks !== null,
      ),
      selectQuery: createSelector(
        selectTrimmedSearch,
        selectSort,
        selectDirection,
        selectPage,
        selectPageSize,
        (
          search: string,
          sort: CatalogSortEnum,
          direction: SortDirectionEnum,
          page: number,
          pageSize: number,
        ): ICatalogQuery => ({
          search: search,
          sort: sort,
          direction: direction,
          page: page,
          size: pageSize,
        }),
      ),
      selectTotalPages: selectTotalPages,
      selectVisiblePages: createSelector(
        selectPage,
        selectTotalPages,
        (page: number, total: number): number[] =>
          visiblePages(page, total, MY_UPLOADS_VISIBLE_PAGES),
      ),
      selectRangeStart: createSelector(
        selectTracks,
        selectPage,
        selectPageSize,
        (tracks: readonly ITrack[] | null, page: number, pageSize: number): number =>
          tracks?.length ? page * pageSize + Constants.ONE : Constants.ZERO,
      ),
      selectRangeEnd: createSelector(
        selectTracks,
        selectPage,
        selectPageSize,
        (tracks: readonly ITrack[] | null, page: number, pageSize: number): number =>
          page * pageSize + (tracks?.length ?? Constants.ZERO),
      ),
      selectEmptyState: createSelector(
        selectTracks,
        selectHasLoadFailed,
        selectTrimmedSearch,
        (
          tracks: readonly ITrack[] | null,
          hasLoadFailed: boolean,
          search: string,
        ): OverviewEmptyStateEnum | null => {
          if (hasLoadFailed) {
            return OverviewEmptyStateEnum.LOAD_FAILED;
          }

          if (tracks === null || tracks.length > Constants.ZERO) {
            return null;
          }

          return search
            ? OverviewEmptyStateEnum.NO_SEARCH_MATCH
            : OverviewEmptyStateEnum.EMPTY_CATALOG;
        },
      ),
      selectPlayerQueue: createSelector(
        selectTracks,
        (tracks: readonly ITrack[] | null): IPlayerTrack[] =>
          (tracks ?? []).flatMap((track: ITrack): IPlayerTrack[] =>
            track.audioUrl
              ? [
                  {
                    id: track.id,
                    title: track.title,
                    artistName: track.artistName,
                    coverUrl: track.coverUrl,
                    audioUrl: track.audioUrl,
                    liked: track.liked,
                    canLike: true,
                  },
                ]
              : [],
          ),
      ),
    };
  },
});
