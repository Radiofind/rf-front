import { afterEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { By } from '@angular/platform-browser';
import { MyUploadsPageComponent } from './my-uploads-page.component';
import { UploadsPreferencesService } from '../../../features/services/uploads-preferences-service/uploads-preferences.service';
import { SelectFieldComponent } from '../../../shared/components/select-field/select-field.component';
import { Links } from '../../../core/constants/links';
import { OwnTracksSortEnum } from '../../../core/enums/own-tracks-sort.enum';
import { TrackActionEnum } from '../../../core/enums/track-action.enum';
import { TrackActionsService } from '../../../features/services/track-actions-service/track-actions.service';
import { TracksPaginationComponent } from '../../../features/components/tracks/tracks-pagination/tracks-pagination.component';
import { TrackStatusEnum } from '../../../core/enums/track-status.enum';
import { UploadsEmptyStateEnum } from '../../../features/enums/uploads-empty-state.enum';
import { DEFAULT_GENERAL_SETTINGS } from '../../../features/constants/settings.constant';
import { MyUploadsPageActions } from '../../../store/ui/my-uploads-page.actions';
import { myUploadsFeature } from '../../../store/my-uploads/my-uploads.feature';
import { playerFeature } from '../../../store/player/player.feature';
import { settingsFeature } from '../../../store/settings/settings.feature';

import type { ComponentFixture } from '@angular/core/testing';
import type { IPlayerTrack } from '../../../core/models/player.model';
import type { ITrack } from '../../../core/models/track.model';

describe('MyUploadsPageComponent', () => {
  const midnight: ITrack = {
    id: 1,
    title: 'Midnight Dreams',
    artistName: 'Neon Lights',
    artistPublicId: '6f1c2b4e-3d5a-4c8e-9b7f-1a2b3c4d5e6f',
    genres: ['AMBIENT'],
    description: null,
    status: TrackStatusEnum.PENDING_REVIEW,
    audioFormat: 'MP3',
    audioSizeBytes: 1024,
    durationSeconds: 214,
    coverUrl: null,
    audioUrl: '/api/tracks/1/audio?token=a',
    playsCount: 0,
    likesCount: 0,
    liked: false,
    own: true,
    downloadable: true,
    likedAt: null,
    createdAt: '2025-04-28T14:32:00Z',
  };
  const space: ITrack = { ...midnight, id: 2, title: 'Lost in Space', audioUrl: '/a/2' };

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
    vi.restoreAllMocks();
  });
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

  const createFixture = async (state: {
    tracks: readonly ITrack[] | null;
    emptyState?: UploadsEmptyStateEnum | null;
    currentTrack?: IPlayerTrack | null;
    radioMode?: boolean;
  }): Promise<ComponentFixture<MyUploadsPageComponent>> => {
    await TestBed.configureTestingModule({
      imports: [MyUploadsPageComponent],
      providers: [
        provideRouter([]),
        { provide: UploadsPreferencesService, useValue: { readPageSize: () => 20 } },
        provideMockStore({
          selectors: [
            { selector: myUploadsFeature.selectTracks, value: state.tracks },
            { selector: myUploadsFeature.selectEmptyState, value: state.emptyState ?? null },
            { selector: myUploadsFeature.selectPlayerQueue, value: queue },
            { selector: myUploadsFeature.selectVisiblePages, value: [0] },
            { selector: myUploadsFeature.selectTotalPages, value: 1 },
            { selector: myUploadsFeature.selectPageSize, value: 10 },
            { selector: myUploadsFeature.selectStatus, value: null },
            { selector: myUploadsFeature.selectSearch, value: '' },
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

    const fixture: ComponentFixture<MyUploadsPageComponent> =
      TestBed.createComponent(MyUploadsPageComponent);
    await fixture.whenStable();

    return fixture;
  };

  const covers = (fixture: ComponentFixture<MyUploadsPageComponent>): HTMLButtonElement[] =>
    Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>(
        '.tracks-table__cover--playable',
      ),
    );

  it('starts playing the uploads from the clicked cover', async () => {
    const fixture: ComponentFixture<MyUploadsPageComponent> = await createFixture({
      tracks: [midnight, space],
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    covers(fixture)[1]?.click();

    expect(dispatch).toHaveBeenCalledWith(
      MyUploadsPageActions.trackPlayed({ queue: queue, startIndex: 1 }),
    );
  });

  it('pauses instead of restarting when the cover of the playing upload is clicked', async () => {
    const fixture: ComponentFixture<MyUploadsPageComponent> = await createFixture({
      tracks: [midnight, space],
      currentTrack: queue[0],
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    covers(fixture)[0]?.click();

    expect(dispatch).toHaveBeenCalledWith(MyUploadsPageActions.playbackToggled());
  });

  it('offers no playback on the covers while radio mode is on', async () => {
    const fixture: ComponentFixture<MyUploadsPageComponent> = await createFixture({
      tracks: [midnight, space],
      radioMode: true,
    });

    expect(covers(fixture)).toHaveLength(0);
  });

  it('leads an artist without uploads to the upload page', async () => {
    const fixture: ComponentFixture<MyUploadsPageComponent> = await createFixture({
      tracks: [],
      emptyState: UploadsEmptyStateEnum.NO_UPLOADS,
    });
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('.first-upload__cta')
      ?.click();

    expect(navigate).toHaveBeenCalledWith([Links.UPLOAD_TRACK_URL]);
  });
  it('asks for the page size chosen in the dropdown', async () => {
    const fixture: ComponentFixture<MyUploadsPageComponent> = await createFixture({
      tracks: [midnight, space],
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');
    const select: SelectFieldComponent<string> = fixture.debugElement.query(
      By.directive(SelectFieldComponent),
    ).componentInstance as SelectFieldComponent<string>;

    select.onSelect('20');

    expect(dispatch).toHaveBeenCalledWith(MyUploadsPageActions.pageSizeSelected({ size: 20 }));
  });
  it('opens the list with the remembered page size', async () => {
    const dispatch = vi.spyOn(MockStore.prototype, 'dispatch');

    await createFixture({ tracks: null });

    expect(dispatch).toHaveBeenCalledWith(MyUploadsPageActions.opened({ pageSize: 20 }));
  });

  it('switches to the chosen status tab', async () => {
    const fixture: ComponentFixture<MyUploadsPageComponent> = await createFixture({
      tracks: [midnight],
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    (fixture.nativeElement as HTMLElement)
      .querySelectorAll<HTMLButtonElement>('.my-uploads__tab')[3]!
      .click();

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(
      MyUploadsPageActions.statusSelected({ status: TrackStatusEnum.REJECTED }),
    );
  });

  it('does not reload when the open tab is chosen again', async () => {
    const fixture: ComponentFixture<MyUploadsPageComponent> = await createFixture({
      tracks: [midnight],
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    (fixture.nativeElement as HTMLElement)
      .querySelectorAll<HTMLButtonElement>('.my-uploads__tab')[0]!
      .click();

    expect(dispatch).not.toHaveBeenCalled();
  });

  it('searches for what the artist types', async () => {
    const fixture: ComponentFixture<MyUploadsPageComponent> = await createFixture({
      tracks: [midnight],
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');
    const search: HTMLInputElement = (fixture.nativeElement as HTMLElement).querySelector(
      '.tracks-search__input',
    )!;
    search.value = 'space';

    search.dispatchEvent(new Event('input'));

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(
      MyUploadsPageActions.searchChanged({ search: 'space' }),
    );
  });

  it('clears the search and filters from the empty result', async () => {
    const fixture: ComponentFixture<MyUploadsPageComponent> = await createFixture({
      tracks: [],
      emptyState: UploadsEmptyStateEnum.NO_SEARCH_MATCH,
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('.no-match__action')!
      .click();

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(MyUploadsPageActions.filtersReset());
  });

  it('loads the uploads again after a failure', async () => {
    const fixture: ComponentFixture<MyUploadsPageComponent> = await createFixture({
      tracks: null,
      emptyState: UploadsEmptyStateEnum.LOAD_FAILED,
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('.no-match__action')!
      .click();

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(MyUploadsPageActions.retryClicked());
  });

  it('sorts by the chosen column', async () => {
    const fixture: ComponentFixture<MyUploadsPageComponent> = await createFixture({
      tracks: [midnight],
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('.tracks-table__sort')!
      .click();

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(
      MyUploadsPageActions.sortSelected({ sort: OwnTracksSortEnum.TITLE }),
    );
  });

  it('opens the chosen page', async () => {
    const fixture: ComponentFixture<MyUploadsPageComponent> = await createFixture({
      tracks: [midnight],
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    (
      fixture.debugElement.query(By.directive(TracksPaginationComponent))
        .componentInstance as TracksPaginationComponent
    ).pageSelected.emit(1);

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(
      MyUploadsPageActions.pageSelected({ page: 1 }),
    );
  });

  it('hands the chosen action over to the track actions', async () => {
    const fixture: ComponentFixture<MyUploadsPageComponent> = await createFixture({
      tracks: [midnight],
    });
    const run = vi
      .spyOn(TestBed.inject(TrackActionsService), 'run')
      .mockImplementation(() => undefined);
    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>(
        'button[aria-label=\'More actions for "Midnight Dreams"\']',
      )!
      .click();
    await fixture.whenStable();

    document.querySelector<HTMLButtonElement>('.actions__item')!.click();

    expect(run).toHaveBeenCalledExactlyOnceWith(midnight, TrackActionEnum.DETAILS);
  });

  it('plays nothing while radio mode is on', async () => {
    const fixture: ComponentFixture<MyUploadsPageComponent> = await createFixture({
      tracks: [midnight],
      radioMode: true,
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    fixture.componentInstance.onPlayToggle(midnight);

    expect(dispatch).not.toHaveBeenCalled();
  });

  it('plays nothing for an upload without playable audio', async () => {
    const fixture: ComponentFixture<MyUploadsPageComponent> = await createFixture({
      tracks: [midnight],
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    fixture.componentInstance.onPlayToggle({ ...midnight, id: 99 });

    expect(dispatch).not.toHaveBeenCalled();
  });
});
