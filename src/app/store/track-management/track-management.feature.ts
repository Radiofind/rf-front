import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { Constants } from '../../core/constants/constants';
import { SortDirectionEnum } from '../../core/enums/sort-direction.enum';
import {
  DEFAULT_MODERATION_PAGE_SIZE,
  DEFAULT_MODERATION_SORT,
  DEFAULT_MODERATION_STATUS,
  MODERATION_FIRST_SORT_DIRECTION,
  MODERATION_VISIBLE_PAGES,
} from '../../features/constants/moderation.constant';
import { totalPages, visiblePages } from '../../shared/helpers/pagination/pagination.helpers';
import { MainLayoutActions } from '../ui/main-layout.actions';
import { TrackManagementPageActions } from '../ui/track-management-page.actions';
import { TrackManagementApiActions } from './track-management.actions';

import type { ModerationTrackSortEnum } from '../../core/enums/moderation-track-sort.enum';
import type { IPage } from '../../core/models/page.model';
import type {
  IModerationOverview,
  IModerationTrack,
  IModerationTrackDetails,
  IModerationTrackQuery,
} from '../../core/models/moderation.model';
import type { TrackStatus } from '../../core/types/track-status.type';

export interface ITrackManagementState {
  tracks: readonly IModerationTrack[] | null;
  totalElements: number;
  overview: IModerationOverview | null;
  status: TrackStatus | null;
  search: string;
  genre: string | null;
  sort: ModerationTrackSortEnum;
  direction: SortDirectionEnum;
  page: number;
  pageSize: number;
  isLoading: boolean;
  hasLoadFailed: boolean;
  selectedTrackId: number | null;
  details: IModerationTrackDetails | null;
  isDetailsLoading: boolean;
  hasDetailsFailed: boolean;
  isDeciding: boolean;
}

export const initialTrackManagementState: ITrackManagementState = {
  tracks: null,
  totalElements: Constants.ZERO,
  overview: null,
  status: DEFAULT_MODERATION_STATUS,
  search: Constants.EMPTY_STRING,
  genre: null,
  sort: DEFAULT_MODERATION_SORT,
  direction: MODERATION_FIRST_SORT_DIRECTION[DEFAULT_MODERATION_SORT],
  page: Constants.ZERO,
  pageSize: DEFAULT_MODERATION_PAGE_SIZE,
  isLoading: false,
  hasLoadFailed: false,
  selectedTrackId: null,
  details: null,
  isDetailsLoading: false,
  hasDetailsFailed: false,
  isDeciding: false,
};

function nextDirection(
  state: ITrackManagementState,
  sort: ModerationTrackSortEnum,
): SortDirectionEnum {
  if (state.sort !== sort) {
    return MODERATION_FIRST_SORT_DIRECTION[sort];
  }

  return state.direction === SortDirectionEnum.ASC ? SortDirectionEnum.DESC : SortDirectionEnum.ASC;
}

function loading(
  state: ITrackManagementState,
  changes: Partial<ITrackManagementState>,
): ITrackManagementState {
  return { ...state, ...changes, isLoading: true, hasLoadFailed: false };
}

function selecting(state: ITrackManagementState, trackId: number | null): ITrackManagementState {
  return {
    ...state,
    selectedTrackId: trackId,
    details: state.details?.id === trackId ? state.details : null,
    isDetailsLoading: trackId !== null,
    hasDetailsFailed: false,
  };
}

export const trackManagementFeature = createFeature({
  name: 'trackManagement',
  reducer: createReducer(
    initialTrackManagementState,
    on(
      TrackManagementPageActions.opened,
      (
        state: ITrackManagementState,
        { trackId }: { trackId: number | null },
      ): ITrackManagementState => selecting(loading(state, {}), trackId),
    ),
    on(
      TrackManagementPageActions.retryClicked,
      (state: ITrackManagementState): ITrackManagementState => loading(state, {}),
    ),
    on(
      TrackManagementPageActions.statusSelected,
      (
        state: ITrackManagementState,
        { status }: { status: TrackStatus | null },
      ): ITrackManagementState => loading(state, { status: status, page: Constants.ZERO }),
    ),
    on(
      TrackManagementPageActions.searchChanged,
      (state: ITrackManagementState, { search }: { search: string }): ITrackManagementState =>
        loading(state, { search: search, page: Constants.ZERO }),
    ),
    on(
      TrackManagementPageActions.genreSelected,
      (state: ITrackManagementState, { genre }: { genre: string | null }): ITrackManagementState =>
        loading(state, { genre: genre, page: Constants.ZERO }),
    ),
    on(
      TrackManagementPageActions.sortSelected,
      (
        state: ITrackManagementState,
        { sort }: { sort: ModerationTrackSortEnum },
      ): ITrackManagementState =>
        loading(state, { sort: sort, direction: nextDirection(state, sort), page: Constants.ZERO }),
    ),
    on(
      TrackManagementPageActions.pageSelected,
      (state: ITrackManagementState, { page }: { page: number }): ITrackManagementState =>
        loading(state, { page: page }),
    ),
    on(
      TrackManagementPageActions.pageSizeSelected,
      (state: ITrackManagementState, { size }: { size: number }): ITrackManagementState =>
        loading(state, { pageSize: size, page: Constants.ZERO }),
    ),
    on(
      TrackManagementPageActions.trackSelected,
      (state: ITrackManagementState, { trackId }: { trackId: number }): ITrackManagementState =>
        selecting(state, trackId),
    ),
    on(
      TrackManagementPageActions.reviewClosed,
      (state: ITrackManagementState): ITrackManagementState => selecting(state, null),
    ),
    on(
      TrackManagementPageActions.detailsRetryClicked,
      (state: ITrackManagementState): ITrackManagementState => ({
        ...state,
        isDetailsLoading: true,
        hasDetailsFailed: false,
      }),
    ),
    on(
      TrackManagementPageActions.approveClicked,
      TrackManagementPageActions.rejectConfirmed,
      (state: ITrackManagementState): ITrackManagementState => ({ ...state, isDeciding: true }),
    ),
    on(
      TrackManagementApiActions.decisionSaved,
      TrackManagementApiActions.decisionFailed,
      (state: ITrackManagementState): ITrackManagementState =>
        loading(
          { ...state, isDeciding: false, isDetailsLoading: state.selectedTrackId !== null },
          {},
        ),
    ),
    on(
      TrackManagementApiActions.tracksLoaded,
      (
        state: ITrackManagementState,
        { page }: { page: IPage<IModerationTrack> },
      ): ITrackManagementState => ({
        ...state,
        tracks: page.items,
        totalElements: page.totalElements,
        page: page.page,
        isLoading: false,
        hasLoadFailed: false,
      }),
    ),
    on(
      TrackManagementApiActions.tracksLoadFailed,
      (state: ITrackManagementState): ITrackManagementState => ({
        ...state,
        isLoading: false,
        hasLoadFailed: true,
      }),
    ),
    on(
      TrackManagementApiActions.overviewLoaded,
      (
        state: ITrackManagementState,
        { overview }: { overview: IModerationOverview },
      ): ITrackManagementState => ({ ...state, overview: overview }),
    ),
    on(
      TrackManagementApiActions.detailsLoaded,
      (
        state: ITrackManagementState,
        { details }: { details: IModerationTrackDetails },
      ): ITrackManagementState =>
        details.id === state.selectedTrackId
          ? { ...state, details: details, isDetailsLoading: false, hasDetailsFailed: false }
          : state,
    ),
    on(
      TrackManagementApiActions.detailsLoadFailed,
      (state: ITrackManagementState): ITrackManagementState => ({
        ...state,
        isDetailsLoading: false,
        hasDetailsFailed: true,
      }),
    ),
    on(MainLayoutActions.closed, (): ITrackManagementState => initialTrackManagementState),
  ),
  extraSelectors: ({
    selectTracks,
    selectTotalElements,
    selectStatus,
    selectSearch,
    selectGenre,
    selectSort,
    selectDirection,
    selectPage,
    selectPageSize,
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
        selectStatus,
        selectTrimmedSearch,
        selectGenre,
        selectSort,
        selectDirection,
        selectPage,
        selectPageSize,
        (
          status: TrackStatus | null,
          search: string,
          genre: string | null,
          sort: ModerationTrackSortEnum,
          direction: SortDirectionEnum,
          page: number,
          pageSize: number,
        ): IModerationTrackQuery => ({
          status: status,
          search: search,
          genre: genre,
          sort: sort,
          direction: direction,
          page: page,
          size: pageSize,
        }),
      ),
      selectHasFilters: createSelector(
        selectTrimmedSearch,
        selectGenre,
        (search: string, genre: string | null): boolean =>
          search !== Constants.EMPTY_STRING || genre !== null,
      ),
      selectTotalPages: selectTotalPages,
      selectVisiblePages: createSelector(
        selectPage,
        selectTotalPages,
        (page: number, total: number): number[] =>
          visiblePages(page, total, MODERATION_VISIBLE_PAGES),
      ),
      selectRangeStart: createSelector(
        selectTracks,
        selectPage,
        selectPageSize,
        (tracks: readonly IModerationTrack[] | null, page: number, pageSize: number): number =>
          tracks?.length ? page * pageSize + Constants.ONE : Constants.ZERO,
      ),
      selectRangeEnd: createSelector(
        selectTracks,
        selectPage,
        selectPageSize,
        (tracks: readonly IModerationTrack[] | null, page: number, pageSize: number): number =>
          page * pageSize + (tracks?.length ?? Constants.ZERO),
      ),
    };
  },
});
