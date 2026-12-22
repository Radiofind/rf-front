import { afterEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { OverviewPageComponent } from './overview-page.component';
import { UploadsPreferencesService } from '../../../features/services/uploads-preferences-service/uploads-preferences.service';
import { OverviewTrackActionsService } from '../../../features/services/overview-track-actions-service/overview-track-actions.service';
import { TracksPaginationComponent } from '../../../features/components/tracks/tracks-pagination/tracks-pagination.component';
import { OverviewEmptyStateEnum } from '../../../features/enums/overview-empty-state.enum';
import { DEFAULT_GENERAL_SETTINGS } from '../../../features/constants/settings.constant';
import { TrackStatusEnum } from '../../../core/enums/track-status.enum';
import { TrackActionEnum } from '../../../core/enums/track-action.enum';
import { CatalogSortEnum } from '../../../core/enums/catalog-sort.enum';
import { OverviewPageActions } from '../../../store/ui/overview-page.actions';
import { overviewFeature } from '../../../store/overview/overview.feature';
import { playerFeature } from '../../../store/player/player.feature';
import { settingsFeature } from '../../../store/settings/settings.feature';

import type { ComponentFixture } from '@angular/core/testing';
import type { IPlayerTrack } from '../../../core/models/player.model';
import type { ITrack } from '../../../core/models/track.model';

describe('OverviewPageComponent', () => {
  const midnight: ITrack = {
    id: 1,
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
    audioUrl: '/a/1',
    playsCount: 12,
    likesCount: 3,
    liked: false,
    own: false,
    downloadable: true,
    createdAt: '2025-04-28T14:32:00Z',
    likedAt: null,
  };
  const space: ITrack = { ...midnight, id: 2, title: 'Lost in Space', audioUrl: '/a/2' };
  const queue: IPlayerTrack[] = [
    {
      id: 1,
      title: 'Midnight Dreams',
      artistName: 'Neon Lights',
      coverUrl: null,
      audioUrl: '/a/1',
      liked: false,
      canLike: true,
    },
    {
      id: 2,
      title: 'Lost in Space',
      artistName: 'Neon Lights',
      coverUrl: null,
      audioUrl: '/a/2',
      liked: false,
      canLike: true,
    },
  ];

  let run: ReturnType<typeof vi.fn>;

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
    vi.restoreAllMocks();
  });

  const createFixture = async (state: {
    tracks: readonly ITrack[] | null;
    emptyState?: OverviewEmptyStateEnum | null;
    currentTrack?: IPlayerTrack | null;
    radioMode?: boolean;
  }): Promise<ComponentFixture<OverviewPageComponent>> => {
    run = vi.fn();
    await TestBed.configureTestingModule({
      imports: [OverviewPageComponent],
      providers: [
        provideRouter([]),
        { provide: UploadsPreferencesService, useValue: { readPageSize: () => 20 } },
        { provide: OverviewTrackActionsService, useValue: { run: run } },
        provideMockStore({
          selectors: [
            { selector: overviewFeature.selectTracks, value: state.tracks },
            { selector: overviewFeature.selectEmptyState, value: state.emptyState ?? null },
            { selector: overviewFeature.selectPlayerQueue, value: queue },
            { selector: overviewFeature.selectVisiblePages, value: [0] },
            { selector: overviewFeature.selectTotalPages, value: 1 },
            { selector: overviewFeature.selectPageSize, value: 10 },
            { selector: overviewFeature.selectSearch, value: '' },
            { selector: overviewFeature.selectSort, value: CatalogSortEnum.UPLOADED },
            { selector: playerFeature.selectCurrentTrack, value: state.currentTrack ?? null },
            { selector: playerFeature.selectIsPlaying, value: state.currentTrack != null },
            {
              selector: settingsFeature.selectSettings,
              value: { ...DEFAULT_GENERAL_SETTINGS, radioMode: state.radioMode ?? false },
            },
          ],
        }),
      ],
    }).compileComponents();

    const fixture: ComponentFixture<OverviewPageComponent> =
      TestBed.createComponent(OverviewPageComponent);
    await fixture.whenStable();

    return fixture;
  };

  const element = (fixture: ComponentFixture<OverviewPageComponent>): HTMLElement =>
    fixture.nativeElement as HTMLElement;

  const menuItems = async (
    fixture: ComponentFixture<OverviewPageComponent>,
    title: string,
  ): Promise<string[]> => {
    element(fixture)
      .querySelector<HTMLButtonElement>(`button[aria-label='More actions for "${title}"']`)
      ?.click();
    await fixture.whenStable();

    return Array.from(document.querySelectorAll('.actions__item'), (item: Element) =>
      item.textContent.trim(),
    );
  };

  it('opens the overview with the remembered page size', async () => {
    const dispatch = vi.spyOn(MockStore.prototype, 'dispatch');

    await createFixture({ tracks: null });

    expect(dispatch).toHaveBeenCalledWith(OverviewPageActions.opened({ pageSize: 20 }));
  });

  it('shows published tracks with their upload date and without a status column', async () => {
    const fixture: ComponentFixture<OverviewPageComponent> = await createFixture({
      tracks: [midnight],
    });

    expect(element(fixture).querySelector('.tracks-table__head--status')).toBeNull();
    expect(element(fixture).querySelector('.tracks-table__head--date')?.textContent).toContain(
      'Uploaded',
    );
    expect(element(fixture).querySelector('.tracks-table__title')?.textContent.trim()).toBe(
      'Midnight Dreams',
    );
  });

  it.each([
    [
      'a track of another artist outside the library',
      { ...midnight },
      ['Track Details', 'Go to Artist Profile', 'Add to Library', 'Download Track', 'Report Track'],
    ],
    [
      'a track of another artist in the library',
      { ...midnight, liked: true },
      [
        'Track Details',
        'Go to Artist Profile',
        'Remove from Library',
        'Download Track',
        'Report Track',
      ],
    ],
    [
      'a track of another artist who does not allow downloads',
      { ...midnight, downloadable: false },
      ['Track Details', 'Go to Artist Profile', 'Add to Library', 'Report Track'],
    ],
    [
      'an own track',
      { ...midnight, own: true },
      ['Track Details', 'Add to Library', 'Download Track'],
    ],
  ])('offers the actions that fit %s', async (_: string, track: ITrack, expected: string[]) => {
    const fixture: ComponentFixture<OverviewPageComponent> = await createFixture({
      tracks: [track],
    });

    expect(await menuItems(fixture, 'Midnight Dreams')).toEqual(expected);
  });

  it('hands the chosen action over to the overview actions', async () => {
    const fixture: ComponentFixture<OverviewPageComponent> = await createFixture({
      tracks: [midnight],
    });
    await menuItems(fixture, 'Midnight Dreams');

    Array.from(document.querySelectorAll<HTMLButtonElement>('.actions__item'))
      .find((item: HTMLButtonElement) => item.textContent.trim() === 'Add to Library')
      ?.click();

    expect(run).toHaveBeenCalledExactlyOnceWith(midnight, TrackActionEnum.ADD_TO_LIBRARY);
  });

  it('starts playing the overview from the clicked cover', async () => {
    const fixture: ComponentFixture<OverviewPageComponent> = await createFixture({
      tracks: [midnight, space],
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    element(fixture)
      .querySelectorAll<HTMLButtonElement>('.tracks-table__cover--playable')[1]
      ?.click();

    expect(dispatch).toHaveBeenCalledWith(
      OverviewPageActions.trackPlayed({ queue: queue, startIndex: 1 }),
    );
  });

  it('pauses instead of restarting when the playing track is clicked', async () => {
    const fixture: ComponentFixture<OverviewPageComponent> = await createFixture({
      tracks: [midnight, space],
      currentTrack: queue[0],
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    element(fixture).querySelector<HTMLButtonElement>('.tracks-table__cover--playable')?.click();

    expect(dispatch).toHaveBeenCalledWith(OverviewPageActions.playbackToggled());
  });

  it('hides the search while nothing is published', async () => {
    const fixture: ComponentFixture<OverviewPageComponent> = await createFixture({
      tracks: [],
      emptyState: OverviewEmptyStateEnum.EMPTY_CATALOG,
    });

    expect(element(fixture).querySelector('app-tracks-search')).toBeNull();
    expect(element(fixture).querySelector('app-overview-empty-state')).not.toBeNull();
  });

  it('clears the search from the empty search result', async () => {
    const fixture: ComponentFixture<OverviewPageComponent> = await createFixture({
      tracks: [],
      emptyState: OverviewEmptyStateEnum.NO_SEARCH_MATCH,
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    element(fixture).querySelector<HTMLButtonElement>('.no-match__action')?.click();

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(OverviewPageActions.searchReset());
  });

  it('loads the tracks again after a failure', async () => {
    const fixture: ComponentFixture<OverviewPageComponent> = await createFixture({
      tracks: null,
      emptyState: OverviewEmptyStateEnum.LOAD_FAILED,
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    element(fixture).querySelector<HTMLButtonElement>('.no-match__action')!.click();

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(OverviewPageActions.retryClicked());
  });

  it('searches for what the listener types', async () => {
    const fixture: ComponentFixture<OverviewPageComponent> = await createFixture({
      tracks: [midnight],
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');
    const search: HTMLInputElement = element(fixture).querySelector('.tracks-search__input')!;
    search.value = 'neon';

    search.dispatchEvent(new Event('input'));

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(
      OverviewPageActions.searchChanged({ search: 'neon' }),
    );
  });

  it('sorts by the chosen column', async () => {
    const fixture: ComponentFixture<OverviewPageComponent> = await createFixture({
      tracks: [midnight],
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    element(fixture).querySelector<HTMLButtonElement>('.tracks-table__sort')!.click();

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(
      OverviewPageActions.sortSelected({ sort: CatalogSortEnum.TITLE }),
    );
  });

  it('opens the chosen page and page size', async () => {
    const fixture: ComponentFixture<OverviewPageComponent> = await createFixture({
      tracks: [midnight],
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');
    const pagination: TracksPaginationComponent = fixture.debugElement.query(
      By.directive(TracksPaginationComponent),
    ).componentInstance as TracksPaginationComponent;

    pagination.pageSelected.emit(1);
    pagination.pageSizeSelected.emit(50);

    expect(dispatch.mock.calls.map(([action]) => action)).toEqual([
      OverviewPageActions.pageSelected({ page: 1 }),
      OverviewPageActions.pageSizeSelected({ size: 50 }),
    ]);
  });

  it('explains that nothing plays while radio mode is on', async () => {
    const fixture: ComponentFixture<OverviewPageComponent> = await createFixture({
      tracks: [midnight],
      radioMode: true,
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    fixture.componentInstance.onPlayToggle(midnight);

    expect(element(fixture).querySelector('.overview__radio-hint')).not.toBeNull();
    expect(dispatch).not.toHaveBeenCalled();
  });
});
