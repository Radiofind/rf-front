import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { PLATFORM_ID } from '@angular/core';
import { provideState, provideStore, Store } from '@ngrx/store';
import { Actions, provideEffects } from '@ngrx/effects';
import { of, throwError } from 'rxjs';
import { overviewFeature } from './overview.feature';
import * as overviewEffects from './overview.effects';
import * as trackAvailabilityEffects from '../track-availability/track-availability.effects';
import { TrackAvailabilityActions } from '../track-availability/track-availability.actions';
import { OverviewPageActions } from '../ui/overview-page.actions';
import { MainLayoutActions } from '../ui/main-layout.actions';
import { PlayerApiActions } from '../player/player.actions';
import { TrackService } from '../../features/services/track-service/track.service';
import { SnackbarService } from '../../shared/services/snackbar-service/snackbar.service';
import { UploadsPreferencesService } from '../../features/services/uploads-preferences-service/uploads-preferences.service';
import { OverviewEmptyStateEnum } from '../../features/enums/overview-empty-state.enum';
import { CatalogSortEnum } from '../../core/enums/catalog-sort.enum';
import { TrackStatusEnum } from '../../core/enums/track-status.enum';

import type { Action } from '@ngrx/store';
import type { ITrack } from '../../core/models/track.model';

describe('overview state', () => {
  const track: ITrack = {
    id: 42,
    title: 'Midnight Dreams',
    artistName: 'Neon Lights',
    artistPublicId: '6f1c2b4e-3d5a-4c8e-9b7f-1a2b3c4d5e6f',
    genres: ['AMBIENT'],
    description: null,
    status: TrackStatusEnum.APPROVED,
    audioFormat: 'MP3',
    audioSizeBytes: 1024,
    durationSeconds: 214,
    coverUrl: null,
    audioUrl: '/api/tracks/42/audio?token=signed',
    playsCount: 12,
    likesCount: 3,
    liked: false,
    own: false,
    downloadable: true,
    createdAt: '2025-04-28T14:32:00Z',
    likedAt: null,
  };

  let getCatalog: ReturnType<typeof vi.fn>;
  let setLiked: ReturnType<typeof vi.fn>;
  let writePageSize: ReturnType<typeof vi.fn>;
  let snackbar: Record<string, ReturnType<typeof vi.fn>>;

  const configure = (platform: string = 'browser'): Store => {
    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideState(overviewFeature),
        provideEffects(overviewEffects, trackAvailabilityEffects),
        { provide: PLATFORM_ID, useValue: platform },
        { provide: TrackService, useValue: { getCatalog: getCatalog, setLiked: setLiked } },
        { provide: SnackbarService, useValue: snackbar },
        { provide: UploadsPreferencesService, useValue: { writePageSize: writePageSize } },
      ],
    });
    return TestBed.inject<Store>(Store);
  };

  beforeEach(() => {
    TestBed.resetTestingModule();
    getCatalog = vi
      .fn()
      .mockReturnValue(of({ items: [track], page: 0, size: 10, totalElements: 1, hasNext: false }));
    setLiked = vi.fn().mockReturnValue(of(undefined));
    writePageSize = vi.fn();
    snackbar = { success: vi.fn(), error: vi.fn() };
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('loads the latest uploads first when the page opens', () => {
    const store: Store = configure();

    store.dispatch(OverviewPageActions.opened({ pageSize: null }));

    expect(getCatalog).toHaveBeenCalledWith({
      search: '',
      sort: 'UPLOADED',
      direction: 'DESC',
      page: 0,
      size: 10,
    });
    expect(store.selectSignal(overviewFeature.selectTracks)()).toEqual([track]);
  });

  it('opens with the remembered page size', () => {
    const store: Store = configure();

    store.dispatch(OverviewPageActions.opened({ pageSize: 50 }));

    expect(getCatalog).toHaveBeenCalledWith(expect.objectContaining({ size: 50 }));
  });

  it('searches the trimmed text only once typing pauses', () => {
    vi.useFakeTimers();
    const store: Store = configure();

    store.dispatch(OverviewPageActions.searchChanged({ search: 'ne' }));
    store.dispatch(OverviewPageActions.searchChanged({ search: ' neon ' }));
    vi.advanceTimersByTime(300);

    expect(getCatalog).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ search: 'neon', page: 0 }),
    );
  });

  it('sorts a new column in its natural direction and flips it on the second click', () => {
    const store: Store = configure();

    store.dispatch(OverviewPageActions.sortSelected({ sort: CatalogSortEnum.TITLE }));
    store.dispatch(OverviewPageActions.sortSelected({ sort: CatalogSortEnum.TITLE }));

    expect(getCatalog).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ sort: 'TITLE', direction: 'ASC' }),
    );
    expect(getCatalog).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ sort: 'TITLE', direction: 'DESC' }),
    );
  });

  it('remembers the chosen page size and reloads from the first page', () => {
    const store: Store = configure();
    store.dispatch(OverviewPageActions.pageSelected({ page: 3 }));

    store.dispatch(OverviewPageActions.pageSizeSelected({ size: 20 }));

    expect(writePageSize).toHaveBeenCalledExactlyOnceWith(20);
    expect(getCatalog).toHaveBeenLastCalledWith(expect.objectContaining({ page: 0, size: 20 }));
  });

  it('clears the search and loads the first page again', () => {
    vi.useFakeTimers();
    const store: Store = configure();
    store.dispatch(OverviewPageActions.searchChanged({ search: 'neon' }));
    vi.advanceTimersByTime(300);
    vi.useRealTimers();

    store.dispatch(OverviewPageActions.searchReset());

    expect(getCatalog).toHaveBeenLastCalledWith(expect.objectContaining({ search: '', page: 0 }));
  });

  it.each([
    ['nothing is published yet', '', OverviewEmptyStateEnum.EMPTY_CATALOG],
    ['nothing matches the search', 'neon', OverviewEmptyStateEnum.NO_SEARCH_MATCH],
  ])(
    'explains an empty list when %s',
    (_: string, search: string, expected: OverviewEmptyStateEnum) => {
      getCatalog.mockReturnValue(
        of({ items: [], page: 0, size: 10, totalElements: 0, hasNext: false }),
      );
      const store: Store = configure();

      store.dispatch(OverviewPageActions.searchChanged({ search: search }));
      store.dispatch(OverviewPageActions.retryClicked());

      expect(store.selectSignal(overviewFeature.selectEmptyState)()).toBe(expected);
    },
  );

  it('offers a retry when the tracks cannot be loaded', () => {
    getCatalog.mockReturnValue(throwError(() => new Error('offline')));
    const store: Store = configure();

    store.dispatch(OverviewPageActions.opened({ pageSize: null }));

    expect(store.selectSignal(overviewFeature.selectEmptyState)()).toBe(
      OverviewEmptyStateEnum.LOAD_FAILED,
    );
  });

  it('describes which tracks of the total are shown on the current page', () => {
    getCatalog.mockReturnValue(
      of({ items: [track], page: 1, size: 10, totalElements: 25, hasNext: true }),
    );
    const store: Store = configure();

    store.dispatch(OverviewPageActions.pageSelected({ page: 1 }));

    expect(store.selectSignal(overviewFeature.selectRangeStart)()).toBe(11);
    expect(store.selectSignal(overviewFeature.selectRangeEnd)()).toBe(11);
    expect(store.selectSignal(overviewFeature.selectTotalPages)()).toBe(3);
    expect(store.selectSignal(overviewFeature.selectVisiblePages)()).toEqual([0, 1, 2]);
  });

  it('queues every playable track as likeable', () => {
    getCatalog.mockReturnValue(
      of({
        items: [track, { ...track, id: 7, audioUrl: null }],
        page: 0,
        size: 10,
        totalElements: 2,
        hasNext: false,
      }),
    );
    const store: Store = configure();

    store.dispatch(OverviewPageActions.opened({ pageSize: null }));

    expect(store.selectSignal(overviewFeature.selectPlayerQueue)()).toEqual([
      {
        id: 42,
        title: 'Midnight Dreams',
        artistName: 'Neon Lights',
        coverUrl: null,
        audioUrl: '/api/tracks/42/audio?token=signed',
        liked: false,
        canLike: true,
      },
    ]);
  });

  it('adds a track to the library, marks it liked and confirms it', () => {
    const store: Store = configure();
    store.dispatch(OverviewPageActions.opened({ pageSize: null }));

    store.dispatch(OverviewPageActions.libraryToggled({ trackId: 42, liked: true }));

    expect(setLiked).toHaveBeenCalledExactlyOnceWith(42, true);
    expect(store.selectSignal(overviewFeature.selectTracks)()?.[0]).toMatchObject({
      liked: true,
      likesCount: 4,
    });
    expect(snackbar['success']).toHaveBeenCalledExactlyOnceWith('messages.trackAddedToLibrary');
  });

  it('takes a track out of the library and confirms it', () => {
    getCatalog.mockReturnValue(
      of({
        items: [{ ...track, liked: true }],
        page: 0,
        size: 10,
        totalElements: 1,
        hasNext: false,
      }),
    );
    const store: Store = configure();
    store.dispatch(OverviewPageActions.opened({ pageSize: null }));

    store.dispatch(OverviewPageActions.libraryToggled({ trackId: 42, liked: false }));

    expect(setLiked).toHaveBeenCalledExactlyOnceWith(42, false);
    expect(store.selectSignal(overviewFeature.selectTracks)()?.[0]).toMatchObject({
      liked: false,
      likesCount: 2,
    });
    expect(snackbar['success']).toHaveBeenCalledExactlyOnceWith('messages.trackRemovedFromLibrary');
  });

  it('tells the player about a track added to the library', () => {
    const store: Store = configure();
    const dispatched: Action[] = [];
    TestBed.inject(Actions).subscribe((action: Action) => dispatched.push(action));

    store.dispatch(OverviewPageActions.libraryToggled({ trackId: 42, liked: true }));

    expect(dispatched).toContainEqual(PlayerApiActions.likeSaved({ trackId: 42, liked: true }));
  });

  it('keeps the track as it is and reports a library change that cannot be saved', () => {
    setLiked.mockReturnValue(throwError(() => new Error('offline')));
    const store: Store = configure();
    store.dispatch(OverviewPageActions.opened({ pageSize: null }));

    store.dispatch(OverviewPageActions.libraryToggled({ trackId: 42, liked: true }));

    expect(store.selectSignal(overviewFeature.selectTracks)()?.[0]).toMatchObject({
      liked: false,
      likesCount: 3,
    });
    expect(snackbar['error']).toHaveBeenCalledExactlyOnceWith('messages.likeFailed');
  });

  it('loads the tracks again and says so when a track to add is no longer available', () => {
    setLiked.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 404 })));
    const store: Store = configure();
    store.dispatch(OverviewPageActions.opened({ pageSize: null }));

    store.dispatch(OverviewPageActions.libraryToggled({ trackId: 42, liked: true }));

    expect(getCatalog).toHaveBeenCalledTimes(2);
    expect(snackbar['error']).toHaveBeenCalledExactlyOnceWith('messages.trackUnavailable');
  });

  it('refreshes loaded tracks when a track turns out to be no longer available', () => {
    const store: Store = configure();
    store.dispatch(OverviewPageActions.opened({ pageSize: null }));

    store.dispatch(TrackAvailabilityActions.trackUnavailable());

    expect(getCatalog).toHaveBeenCalledTimes(2);
  });

  it('leaves tracks that were never opened alone when a track is no longer available', () => {
    const store: Store = configure();

    store.dispatch(TrackAvailabilityActions.trackUnavailable());

    expect(getCatalog).not.toHaveBeenCalled();
  });

  it('shows a like saved in the player without loading the tracks again', () => {
    const store: Store = configure();
    store.dispatch(OverviewPageActions.opened({ pageSize: null }));

    store.dispatch(PlayerApiActions.likeSaved({ trackId: 42, liked: true }));

    expect(store.selectSignal(overviewFeature.selectTracks)()?.[0]?.liked).toBe(true);
    expect(getCatalog).toHaveBeenCalledOnce();
    expect(snackbar['success']).not.toHaveBeenCalled();
  });

  it('thanks the listener once a report was sent', () => {
    const store: Store = configure();

    store.dispatch(OverviewPageActions.trackReported());

    expect(snackbar['success']).toHaveBeenCalledExactlyOnceWith('messages.trackReported');
  });

  it('does not load during server rendering', () => {
    const store: Store = configure('server');

    store.dispatch(OverviewPageActions.opened({ pageSize: null }));

    expect(getCatalog).not.toHaveBeenCalled();
  });

  it('forgets the tracks when the layout closes', () => {
    const store: Store = configure();
    store.dispatch(OverviewPageActions.opened({ pageSize: null }));

    store.dispatch(MainLayoutActions.closed());

    expect(store.selectSignal(overviewFeature.selectTracks)()).toBeNull();
  });
});
