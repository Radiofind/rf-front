import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import { provideState, provideStore, Store } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { of, throwError } from 'rxjs';
import {
  initialModerationReportsState,
  moderationReportsFeature,
} from './moderation-reports.feature';
import * as moderationReportsEffects from './moderation-reports.effects';
import { ModerationReportsPageActions } from '../ui/moderation-reports-page.actions';
import { MainLayoutActions } from '../ui/main-layout.actions';
import { ModerationService } from '../../features/services/moderation-service/moderation.service';
import { SnackbarService } from '../../shared/services/snackbar-service/snackbar.service';
import { TrackReportStatusEnum } from '../../core/enums/track-report-status.enum';
import { TrackReportReasonEnum } from '../../core/enums/track-report-reason.enum';
import { TrackStatusEnum } from '../../core/enums/track-status.enum';

import type { IPage } from '../../core/models/page.model';
import type { IModerationReport } from '../../core/models/moderation.model';

describe('moderation reports state', () => {
  const report: IModerationReport = {
    id: 5,
    track: {
      id: 42,
      title: 'Neon Pulse',
      artistName: 'Kairo',
      coverUrl: null,
      status: TrackStatusEnum.APPROVED,
    },
    reporterName: 'Ada L.',
    reporterPublicId: '6f1c2b4e-3d5a-4c8e-9b7f-1a2b3c4d5e6f',
    reason: TrackReportReasonEnum.SPAM,
    comment: null,
    status: TrackReportStatusEnum.OPEN,
    createdAt: '2026-12-01T09:00:00Z',
    closedAt: null,
  };

  const page: IPage<IModerationReport> = {
    items: [report],
    page: 0,
    size: 10,
    totalElements: 1,
    hasNext: false,
  };

  let moderation: Record<string, ReturnType<typeof vi.fn>>;
  let snackbar: Record<string, ReturnType<typeof vi.fn>>;

  const configure = (): Store => {
    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideState(moderationReportsFeature),
        provideEffects(moderationReportsEffects),
        { provide: PLATFORM_ID, useValue: 'browser' },
        { provide: ModerationService, useValue: moderation },
        { provide: SnackbarService, useValue: snackbar },
      ],
    });
    return TestBed.inject<Store>(Store);
  };

  beforeEach(() => {
    TestBed.resetTestingModule();
    moderation = {
      getReports: vi.fn().mockReturnValue(of(page)),
      dismissReport: vi.fn().mockReturnValue(of(undefined)),
    };
    snackbar = { success: vi.fn(), error: vi.fn() };
  });

  it('opens on the open reports', () => {
    const store: Store = configure();

    store.dispatch(ModerationReportsPageActions.opened());

    expect(moderation['getReports']).toHaveBeenCalledWith(TrackReportStatusEnum.OPEN, 0, 10);
    expect(store.selectSignal(moderationReportsFeature.selectReports)()).toEqual([report]);
  });

  it('shows the closed reports of the chosen tab from the first page', () => {
    const store: Store = configure();
    store.dispatch(ModerationReportsPageActions.pageSelected({ page: 2 }));

    store.dispatch(
      ModerationReportsPageActions.statusSelected({ status: TrackReportStatusEnum.DISMISSED }),
    );

    expect(moderation['getReports']).toHaveBeenLastCalledWith(
      TrackReportStatusEnum.DISMISSED,
      0,
      10,
    );
  });

  it('dismisses the report and reloads the list', () => {
    const store: Store = configure();
    moderation['getReports']?.mockClear();

    store.dispatch(ModerationReportsPageActions.dismissConfirmed({ reportId: 5 }));

    expect(moderation['dismissReport']).toHaveBeenCalledWith(5);
    expect(snackbar['success']).toHaveBeenCalledWith('moderationReports.messages.dismissed');
    expect(moderation['getReports']).toHaveBeenCalledTimes(1);
  });

  it('tells the moderator when the report could not be dismissed', () => {
    moderation['dismissReport']?.mockReturnValue(throwError(() => new Error('offline')));
    const store: Store = configure();

    store.dispatch(ModerationReportsPageActions.dismissConfirmed({ reportId: 5 }));

    expect(snackbar['error']).toHaveBeenCalledWith('moderationReports.messages.actionFailed');
  });

  it('offers to retry when the reports could not be loaded', () => {
    moderation['getReports']?.mockReturnValueOnce(throwError(() => new Error('offline')));
    const store: Store = configure();
    store.dispatch(ModerationReportsPageActions.opened());
    const failed: boolean = store.selectSignal(moderationReportsFeature.selectHasLoadFailed)();

    store.dispatch(ModerationReportsPageActions.retryClicked());

    expect(failed).toBe(true);
    expect(store.selectSignal(moderationReportsFeature.selectReports)()).toEqual([report]);
  });

  it('loads the first page again in the chosen page size', () => {
    const store: Store = configure();
    store.dispatch(ModerationReportsPageActions.pageSelected({ page: 2 }));

    store.dispatch(ModerationReportsPageActions.pageSizeSelected({ size: 20 }));

    expect(moderation['getReports']).toHaveBeenLastCalledWith(TrackReportStatusEnum.OPEN, 0, 20);
  });

  it('counts the visible range and pages of the loaded reports', () => {
    moderation['getReports']?.mockReturnValue(
      of({
        items: [report, { ...report, id: 6 }],
        page: 1,
        size: 10,
        totalElements: 12,
        hasNext: false,
      }),
    );
    const store: Store = configure();

    store.dispatch(ModerationReportsPageActions.pageSelected({ page: 1 }));

    expect(store.selectSignal(moderationReportsFeature.selectRangeStart)()).toBe(11);
    expect(store.selectSignal(moderationReportsFeature.selectRangeEnd)()).toBe(12);
    expect(store.selectSignal(moderationReportsFeature.selectTotalPages)()).toBe(2);
    expect(store.selectSignal(moderationReportsFeature.selectVisiblePages)()).toEqual([0, 1]);
  });

  it('shows an empty range while nothing is loaded', () => {
    const store: Store = configure();

    expect(store.selectSignal(moderationReportsFeature.selectRangeStart)()).toBe(0);
    expect(store.selectSignal(moderationReportsFeature.selectRangeEnd)()).toBe(0);
  });

  it('loads nothing while the page renders on the server', () => {
    TestBed.overrideProvider(PLATFORM_ID, { useValue: 'server' });
    const store: Store = configure();

    store.dispatch(ModerationReportsPageActions.opened());

    expect(moderation['getReports']).not.toHaveBeenCalled();
  });

  it('starts over once the main layout is closed', () => {
    const store: Store = configure();
    store.dispatch(
      ModerationReportsPageActions.statusSelected({ status: TrackReportStatusEnum.RESOLVED }),
    );

    store.dispatch(MainLayoutActions.closed());

    expect(store.selectSignal(moderationReportsFeature.selectModerationReportsState)()).toEqual(
      initialModerationReportsState,
    );
  });
});
