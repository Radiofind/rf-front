import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { provideState, provideStore, Store } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { of, Subject, throwError } from 'rxjs';
import { initialTrackManagementState, trackManagementFeature } from './track-management.feature';
import * as trackManagementEffects from './track-management.effects';
import { TrackManagementApiActions } from './track-management.actions';
import { TrackManagementPageActions } from '../ui/track-management-page.actions';
import { MainLayoutActions } from '../ui/main-layout.actions';
import { ModerationService } from '../../features/services/moderation-service/moderation.service';
import { SnackbarService } from '../../shared/services/snackbar-service/snackbar.service';
import { TrackStatusEnum } from '../../core/enums/track-status.enum';
import { RejectionReasonEnum } from '../../core/enums/rejection-reason.enum';
import { ModerationTrackSortEnum } from '../../core/enums/moderation-track-sort.enum';

import type { IPage } from '../../core/models/page.model';
import type {
  IModerationOverview,
  IModerationTrack,
  IModerationTrackDetails,
} from '../../core/models/moderation.model';

describe('track management state', () => {
  const track: IModerationTrack = {
    id: 42,
    title: 'Midnight Echo',
    artistName: 'Nova Lane',
    genres: ['SYNTHWAVE'],
    status: TrackStatusEnum.PENDING_REVIEW,
    durationSeconds: 222,
    coverUrl: null,
    createdAt: '2026-11-16T10:24:00Z',
  };

  const details: IModerationTrackDetails = {
    ...track,
    uploaderName: 'Nova Lane',
    uploaderPublicId: '6f1c2b4e-3d5a-4c8e-9b7f-1a2b3c4d5e6f',
    description: null,
    audioFormat: 'MP3',
    audioSizeBytes: 8_400_000,
    audioUrl: '/api/tracks/42/audio?token=signed',
    updatedAt: '2026-11-16T10:24:00Z',
    openReports: 0,
    flags: [],
    latestReview: null,
  };

  const overview: IModerationOverview = {
    total: 248,
    pendingReview: 32,
    approved: 186,
    rejected: 30,
    openReports: 4,
  };

  const page: IPage<IModerationTrack> = {
    items: [track],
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
        provideState(trackManagementFeature),
        provideEffects(trackManagementEffects),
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
      getTracks: vi.fn().mockReturnValue(of(page)),
      getOverview: vi.fn().mockReturnValue(of(overview)),
      getDetails: vi.fn().mockReturnValue(of(details)),
      approve: vi.fn().mockReturnValue(of(undefined)),
      reject: vi.fn().mockReturnValue(of(undefined)),
    };
    snackbar = { success: vi.fn(), error: vi.fn() };
  });

  it('opens on the review queue with the longest waiting tracks first', () => {
    const store: Store = configure();

    store.dispatch(TrackManagementPageActions.opened({ trackId: null }));

    expect(moderation['getTracks']).toHaveBeenCalledWith({
      status: TrackStatusEnum.PENDING_REVIEW,
      search: '',
      genre: null,
      sort: ModerationTrackSortEnum.UPLOADED,
      direction: 'ASC',
      page: 0,
      size: 10,
    });
    expect(store.selectSignal(trackManagementFeature.selectOverview)()).toEqual(overview);
    expect(moderation['getDetails']).not.toHaveBeenCalled();
  });

  it('opens the review of the track named in the link', () => {
    const store: Store = configure();

    store.dispatch(TrackManagementPageActions.opened({ trackId: 42 }));

    expect(moderation['getDetails']).toHaveBeenCalledWith(42);
    expect(store.selectSignal(trackManagementFeature.selectDetails)()).toEqual(details);
  });

  it('filters by genre from the first page', () => {
    const store: Store = configure();
    store.dispatch(TrackManagementPageActions.pageSelected({ page: 3 }));

    store.dispatch(TrackManagementPageActions.genreSelected({ genre: 'SYNTHWAVE' }));

    expect(moderation['getTracks']).toHaveBeenLastCalledWith(
      expect.objectContaining({ genre: 'SYNTHWAVE', page: 0 }),
    );
  });

  it('ignores details that arrive after another track was selected', () => {
    const store: Store = configure();
    store.dispatch(TrackManagementPageActions.trackSelected({ trackId: 7 }));

    store.dispatch(TrackManagementApiActions.detailsLoaded({ details: details }));

    expect(store.selectSignal(trackManagementFeature.selectDetails)()).toBeNull();
  });

  it('approves with the comment and refreshes list, counters and review', () => {
    const store: Store = configure();
    store.dispatch(TrackManagementPageActions.trackSelected({ trackId: 42 }));
    moderation['getTracks']?.mockClear();
    moderation['getOverview']?.mockClear();
    moderation['getDetails']?.mockClear();

    store.dispatch(
      TrackManagementPageActions.approveClicked({ trackId: 42, comment: 'Great mix' }),
    );

    expect(moderation['approve']).toHaveBeenCalledWith(42, { comment: 'Great mix' });
    expect(snackbar['success']).toHaveBeenCalledWith('moderation.messages.approved');
    expect(moderation['getTracks']).toHaveBeenCalledTimes(1);
    expect(moderation['getOverview']).toHaveBeenCalledTimes(1);
    expect(moderation['getDetails']).toHaveBeenCalledWith(42);
  });

  it('sends the reason and comment when a track is rejected', () => {
    const store: Store = configure();

    store.dispatch(
      TrackManagementPageActions.rejectConfirmed({
        trackId: 42,
        decision: { reason: RejectionReasonEnum.COPYRIGHT, comment: 'Sample not cleared' },
      }),
    );

    expect(moderation['reject']).toHaveBeenCalledWith(42, {
      reason: RejectionReasonEnum.COPYRIGHT,
      comment: 'Sample not cleared',
    });
    expect(snackbar['success']).toHaveBeenCalledWith('moderation.messages.rejected');
  });

  it('tells the moderator when someone else decided first', () => {
    moderation['approve']?.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 409 })),
    );
    const store: Store = configure();

    store.dispatch(TrackManagementPageActions.approveClicked({ trackId: 42, comment: null }));

    expect(snackbar['error']).toHaveBeenCalledWith('moderation.messages.alreadyDecided');
    expect(store.selectSignal(trackManagementFeature.selectIsDeciding)()).toBe(false);
  });

  it('reports any other failed decision as not saved', () => {
    moderation['reject']?.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 500 })));
    const store: Store = configure();

    store.dispatch(
      TrackManagementPageActions.rejectConfirmed({
        trackId: 42,
        decision: { reason: RejectionReasonEnum.OTHER, comment: 'Why' },
      }),
    );

    expect(snackbar['error']).toHaveBeenCalledWith('moderation.messages.decisionFailed');
  });

  it('searches the trimmed text only once typing pauses', () => {
    vi.useFakeTimers();
    const store: Store = configure();

    store.dispatch(TrackManagementPageActions.searchChanged({ search: ' neo' }));
    store.dispatch(TrackManagementPageActions.searchChanged({ search: ' neon ' }));
    vi.advanceTimersByTime(300);
    vi.useRealTimers();

    expect(moderation['getTracks']).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ search: 'neon', page: 0 }),
    );
  });

  it('turns the sort around when the same column is chosen again', () => {
    const store: Store = configure();

    store.dispatch(
      TrackManagementPageActions.sortSelected({ sort: ModerationTrackSortEnum.UPLOADED }),
    );

    expect(moderation['getTracks']).toHaveBeenLastCalledWith(
      expect.objectContaining({ sort: ModerationTrackSortEnum.UPLOADED, direction: 'DESC' }),
    );
  });

  it('sorts a new column in its natural direction from the first page', () => {
    const store: Store = configure();
    store.dispatch(TrackManagementPageActions.pageSelected({ page: 2 }));

    store.dispatch(
      TrackManagementPageActions.sortSelected({ sort: ModerationTrackSortEnum.DURATION }),
    );

    expect(moderation['getTracks']).toHaveBeenLastCalledWith(
      expect.objectContaining({
        sort: ModerationTrackSortEnum.DURATION,
        direction: 'DESC',
        page: 0,
      }),
    );
  });

  it('loads the first page again in the chosen page size', () => {
    const store: Store = configure();
    store.dispatch(TrackManagementPageActions.pageSelected({ page: 2 }));

    store.dispatch(TrackManagementPageActions.pageSizeSelected({ size: 20 }));

    expect(moderation['getTracks']).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 0, size: 20 }),
    );
  });

  it('remembers that the tracks could not be loaded and loads them again on retry', () => {
    moderation['getTracks']?.mockReturnValueOnce(throwError(() => new Error('offline')));
    const store: Store = configure();
    store.dispatch(TrackManagementPageActions.opened({ trackId: null }));
    const failed: boolean = store.selectSignal(trackManagementFeature.selectHasLoadFailed)();

    store.dispatch(TrackManagementPageActions.retryClicked());

    expect(failed).toBe(true);
    expect(store.selectSignal(trackManagementFeature.selectHasLoadFailed)()).toBe(false);
    expect(store.selectSignal(trackManagementFeature.selectTracks)()).toEqual([track]);
  });

  it('keeps the page usable when the counters cannot be loaded', () => {
    moderation['getOverview']?.mockReturnValue(throwError(() => new Error('offline')));
    const store: Store = configure();

    store.dispatch(TrackManagementPageActions.opened({ trackId: null }));

    expect(store.selectSignal(trackManagementFeature.selectOverview)()).toBeNull();
    expect(store.selectSignal(trackManagementFeature.selectTracks)()).toEqual([track]);
  });

  it('offers to load the review again when its details fail', () => {
    moderation['getDetails']?.mockReturnValueOnce(throwError(() => new Error('offline')));
    const store: Store = configure();
    store.dispatch(TrackManagementPageActions.trackSelected({ trackId: 42 }));
    const failed: boolean = store.selectSignal(trackManagementFeature.selectHasDetailsFailed)();

    store.dispatch(TrackManagementPageActions.detailsRetryClicked());

    expect(failed).toBe(true);
    expect(store.selectSignal(trackManagementFeature.selectDetails)()).toEqual(details);
  });

  it('forgets the review once it is closed', () => {
    const store: Store = configure();
    store.dispatch(TrackManagementPageActions.trackSelected({ trackId: 42 }));

    store.dispatch(TrackManagementPageActions.reviewClosed());

    expect(store.selectSignal(trackManagementFeature.selectSelectedTrackId)()).toBeNull();
    expect(store.selectSignal(trackManagementFeature.selectDetails)()).toBeNull();
    expect(store.selectSignal(trackManagementFeature.selectIsDetailsLoading)()).toBe(false);
  });

  it('keeps the details of the selected track while it is selected again', () => {
    const store: Store = configure();
    store.dispatch(TrackManagementPageActions.trackSelected({ trackId: 42 }));
    moderation['getDetails']?.mockReturnValue(new Subject());

    store.dispatch(TrackManagementPageActions.trackSelected({ trackId: 42 }));

    expect(store.selectSignal(trackManagementFeature.selectDetails)()).toEqual(details);
  });

  it('loads nothing while the page renders on the server', () => {
    TestBed.overrideProvider(PLATFORM_ID, { useValue: 'server' });
    const store: Store = configure();

    store.dispatch(TrackManagementPageActions.opened({ trackId: 42 }));

    expect(moderation['getTracks']).not.toHaveBeenCalled();
    expect(moderation['getOverview']).not.toHaveBeenCalled();
    expect(moderation['getDetails']).not.toHaveBeenCalled();
  });

  it('starts over once the main layout is closed', () => {
    const store: Store = configure();
    store.dispatch(TrackManagementPageActions.opened({ trackId: 42 }));
    store.dispatch(TrackManagementPageActions.statusSelected({ status: TrackStatusEnum.APPROVED }));

    store.dispatch(MainLayoutActions.closed());

    expect(store.selectSignal(trackManagementFeature.selectTrackManagementState)()).toEqual(
      initialTrackManagementState,
    );
  });

  it('counts the visible range and pages of the loaded tracks', () => {
    moderation['getTracks']?.mockReturnValue(
      of({
        items: [track, { ...track, id: 7 }],
        page: 1,
        size: 10,
        totalElements: 12,
        hasNext: false,
      }),
    );
    const store: Store = configure();

    store.dispatch(TrackManagementPageActions.pageSelected({ page: 1 }));

    expect(store.selectSignal(trackManagementFeature.selectRangeStart)()).toBe(11);
    expect(store.selectSignal(trackManagementFeature.selectRangeEnd)()).toBe(12);
    expect(store.selectSignal(trackManagementFeature.selectTotalPages)()).toBe(2);
    expect(store.selectSignal(trackManagementFeature.selectVisiblePages)()).toEqual([0, 1]);
  });

  it('shows an empty range while nothing is loaded', () => {
    const store: Store = configure();

    expect(store.selectSignal(trackManagementFeature.selectRangeStart)()).toBe(0);
    expect(store.selectSignal(trackManagementFeature.selectRangeEnd)()).toBe(0);
  });

  it.each([
    [' ', null, false],
    ['neon', null, true],
    ['', 'SYNTHWAVE', true],
  ])('treats the search %j with genre %j as filtered: %s', (search, genre, filtered) => {
    vi.useFakeTimers();
    const store: Store = configure();

    store.dispatch(TrackManagementPageActions.searchChanged({ search: search }));
    store.dispatch(TrackManagementPageActions.genreSelected({ genre: genre }));
    vi.useRealTimers();

    expect(store.selectSignal(trackManagementFeature.selectHasFilters)()).toBe(filtered);
  });
});
