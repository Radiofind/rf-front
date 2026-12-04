import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { Constants } from '../../core/constants/constants';
import { TrackReportStatusEnum } from '../../core/enums/track-report-status.enum';
import {
  DEFAULT_MODERATION_PAGE_SIZE,
  MODERATION_VISIBLE_PAGES,
} from '../../features/constants/moderation.constant';
import { totalPages, visiblePages } from '../../shared/helpers/pagination/pagination.helpers';
import { MainLayoutActions } from '../ui/main-layout.actions';
import { ModerationReportsPageActions } from '../ui/moderation-reports-page.actions';
import { ModerationReportsApiActions } from './moderation-reports.actions';

import type { IPage } from '../../core/models/page.model';
import type { IModerationReport } from '../../core/models/moderation.model';

export interface IModerationReportsState {
  reports: readonly IModerationReport[] | null;
  totalElements: number;
  status: TrackReportStatusEnum;
  page: number;
  pageSize: number;
  isLoading: boolean;
  hasLoadFailed: boolean;
}

export const initialModerationReportsState: IModerationReportsState = {
  reports: null,
  totalElements: Constants.ZERO,
  status: TrackReportStatusEnum.OPEN,
  page: Constants.ZERO,
  pageSize: DEFAULT_MODERATION_PAGE_SIZE,
  isLoading: false,
  hasLoadFailed: false,
};

function loading(
  state: IModerationReportsState,
  changes: Partial<IModerationReportsState>,
): IModerationReportsState {
  return { ...state, ...changes, isLoading: true, hasLoadFailed: false };
}

export const moderationReportsFeature = createFeature({
  name: 'moderationReports',
  reducer: createReducer(
    initialModerationReportsState,
    on(
      ModerationReportsPageActions.opened,
      ModerationReportsPageActions.retryClicked,
      ModerationReportsApiActions.reportDismissed,
      (state: IModerationReportsState): IModerationReportsState => loading(state, {}),
    ),
    on(
      ModerationReportsPageActions.statusSelected,
      (
        state: IModerationReportsState,
        { status }: { status: TrackReportStatusEnum },
      ): IModerationReportsState =>
        loading(state, { status: status, page: Constants.ZERO, reports: null }),
    ),
    on(
      ModerationReportsPageActions.pageSelected,
      (state: IModerationReportsState, { page }: { page: number }): IModerationReportsState =>
        loading(state, { page: page }),
    ),
    on(
      ModerationReportsPageActions.pageSizeSelected,
      (state: IModerationReportsState, { size }: { size: number }): IModerationReportsState =>
        loading(state, { pageSize: size, page: Constants.ZERO }),
    ),
    on(
      ModerationReportsApiActions.reportsLoaded,
      (
        state: IModerationReportsState,
        { page }: { page: IPage<IModerationReport> },
      ): IModerationReportsState => ({
        ...state,
        reports: page.items,
        totalElements: page.totalElements,
        page: page.page,
        isLoading: false,
        hasLoadFailed: false,
      }),
    ),
    on(
      ModerationReportsApiActions.reportsLoadFailed,
      (state: IModerationReportsState): IModerationReportsState => ({
        ...state,
        isLoading: false,
        hasLoadFailed: true,
      }),
    ),
    on(MainLayoutActions.closed, (): IModerationReportsState => initialModerationReportsState),
  ),
  extraSelectors: ({ selectReports, selectTotalElements, selectPage, selectPageSize }) => {
    const selectTotalPages = createSelector(
      selectTotalElements,
      selectPageSize,
      (total: number, pageSize: number): number => totalPages(total, pageSize),
    );

    return {
      selectTotalPages: selectTotalPages,
      selectVisiblePages: createSelector(
        selectPage,
        selectTotalPages,
        (page: number, total: number): number[] =>
          visiblePages(page, total, MODERATION_VISIBLE_PAGES),
      ),
      selectRangeStart: createSelector(
        selectReports,
        selectPage,
        selectPageSize,
        (reports: readonly IModerationReport[] | null, page: number, pageSize: number): number =>
          reports?.length ? page * pageSize + Constants.ONE : Constants.ZERO,
      ),
      selectRangeEnd: createSelector(
        selectReports,
        selectPage,
        selectPageSize,
        (reports: readonly IModerationReport[] | null, page: number, pageSize: number): number =>
          page * pageSize + (reports?.length ?? Constants.ZERO),
      ),
    };
  },
});
