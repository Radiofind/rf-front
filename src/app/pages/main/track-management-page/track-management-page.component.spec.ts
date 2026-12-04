import { afterEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { By } from '@angular/platform-browser';
import { TrackManagementPageComponent } from './track-management-page.component';
import type { SelectFieldComponent } from '../../../shared/components/select-field/select-field.component';
import { TracksPaginationComponent } from '../../../features/components/tracks/tracks-pagination/tracks-pagination.component';
import { TrackReviewPanelComponent } from '../../../features/components/moderation/track-review-panel/track-review-panel.component';
import { trackManagementFeature } from '../../../store/track-management/track-management.feature';
import { TrackManagementPageActions } from '../../../store/ui/track-management-page.actions';
import { ModerationTrackSortEnum } from '../../../core/enums/moderation-track-sort.enum';
import { RejectionReasonEnum } from '../../../core/enums/rejection-reason.enum';
import { SortDirectionEnum } from '../../../core/enums/sort-direction.enum';
import { TrackStatusEnum } from '../../../core/enums/track-status.enum';

import type { ComponentFixture } from '@angular/core/testing';
import type { IModerationOverview, IModerationTrack } from '../../../core/models/moderation.model';
import type { TrackStatus } from '../../../core/types/track-status.type';

describe('TrackManagementPageComponent', () => {
  const echo: IModerationTrack = {
    id: 42,
    title: 'Midnight Echo',
    artistName: 'Nova Lane',
    genres: ['SYNTHWAVE'],
    status: TrackStatusEnum.PENDING_REVIEW,
    durationSeconds: 222,
    coverUrl: null,
    createdAt: '2026-11-16T10:24:00Z',
  };

  const overview: IModerationOverview = {
    total: 248,
    pendingReview: 32,
    approved: 186,
    rejected: 30,
    openReports: 4,
  };

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
    vi.restoreAllMocks();
  });

  const createFixture = async (state: {
    tracks?: readonly IModerationTrack[] | null;
    overview?: IModerationOverview | null;
    status?: TrackStatus | null;
    hasLoadFailed?: boolean;
    hasFilters?: boolean;
    selectedTrackId?: number | null;
    trackIdParam?: string | null;
  }): Promise<ComponentFixture<TrackManagementPageComponent>> => {
    await TestBed.configureTestingModule({
      imports: [TrackManagementPageComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: convertToParamMap(
                state.trackIdParam ? { trackId: state.trackIdParam } : {},
              ),
            },
          },
        },
        provideMockStore({
          selectors: [
            { selector: trackManagementFeature.selectTracks, value: state.tracks ?? null },
            { selector: trackManagementFeature.selectOverview, value: state.overview ?? null },
            {
              selector: trackManagementFeature.selectStatus,
              value: state.status === undefined ? TrackStatusEnum.PENDING_REVIEW : state.status,
            },
            { selector: trackManagementFeature.selectSearch, value: '' },
            { selector: trackManagementFeature.selectGenre, value: null },
            {
              selector: trackManagementFeature.selectSort,
              value: ModerationTrackSortEnum.UPLOADED,
            },
            { selector: trackManagementFeature.selectDirection, value: SortDirectionEnum.ASC },
            { selector: trackManagementFeature.selectPage, value: 0 },
            { selector: trackManagementFeature.selectPageSize, value: 10 },
            {
              selector: trackManagementFeature.selectTotalElements,
              value: state.tracks?.length ?? 0,
            },
            { selector: trackManagementFeature.selectTotalPages, value: 1 },
            { selector: trackManagementFeature.selectVisiblePages, value: [0] },
            { selector: trackManagementFeature.selectRangeStart, value: 1 },
            { selector: trackManagementFeature.selectRangeEnd, value: state.tracks?.length ?? 0 },
            { selector: trackManagementFeature.selectIsLoading, value: false },
            {
              selector: trackManagementFeature.selectHasLoadFailed,
              value: state.hasLoadFailed ?? false,
            },
            { selector: trackManagementFeature.selectHasFilters, value: state.hasFilters ?? false },
            {
              selector: trackManagementFeature.selectSelectedTrackId,
              value: state.selectedTrackId ?? null,
            },
            { selector: trackManagementFeature.selectDetails, value: null },
            { selector: trackManagementFeature.selectIsDetailsLoading, value: true },
            { selector: trackManagementFeature.selectHasDetailsFailed, value: false },
            { selector: trackManagementFeature.selectIsDeciding, value: false },
          ],
        }),
      ],
    }).compileComponents();
    const fixture: ComponentFixture<TrackManagementPageComponent> = TestBed.createComponent(
      TrackManagementPageComponent,
    );
    await fixture.whenStable();

    return fixture;
  };

  const element = (fixture: ComponentFixture<TrackManagementPageComponent>): HTMLElement =>
    fixture.nativeElement as HTMLElement;

  it('opens on the review of the track named in the link', async () => {
    const dispatch = vi.spyOn(MockStore.prototype, 'dispatch');

    await createFixture({ tracks: [echo], trackIdParam: '42' });

    expect(dispatch).toHaveBeenCalledWith(TrackManagementPageActions.opened({ trackId: 42 }));
  });

  it.each([['abc'], ['-3'], ['0'], ['1.5']])(
    'opens without a review when the link names the track %s',
    async (trackIdParam: string) => {
      const dispatch = vi.spyOn(MockStore.prototype, 'dispatch');

      await createFixture({ tracks: [echo], trackIdParam: trackIdParam });

      expect(dispatch).toHaveBeenCalledWith(TrackManagementPageActions.opened({ trackId: null }));
    },
  );

  it('shows the counters of the moderation overview', async () => {
    const fixture: ComponentFixture<TrackManagementPageComponent> = await createFixture({
      tracks: [echo],
      overview: overview,
    });
    const values: string[] = Array.from(
      element(fixture).querySelectorAll('.moderation__kpi-value'),
      (value: Element) => value.textContent.trim(),
    );
    const counts: string[] = Array.from(
      element(fixture).querySelectorAll('.moderation__tab-count'),
      (count: Element) => count.textContent.trim(),
    );

    expect(values).toEqual(['248', '32', '186', '30']);
    expect(counts).toEqual(['248', '32', '186', '30']);
  });

  it('shows dashes until the counters have loaded', async () => {
    const fixture: ComponentFixture<TrackManagementPageComponent> = await createFixture({
      tracks: [echo],
    });
    const values: string[] = Array.from(
      element(fixture).querySelectorAll('.moderation__kpi-value'),
      (value: Element) => value.textContent.trim(),
    );

    expect(values).toEqual(['–', '–', '–', '–']);
    expect(element(fixture).querySelector('.moderation__tab-count')).toBeNull();
  });

  it('switches to the chosen status tab', async () => {
    const fixture: ComponentFixture<TrackManagementPageComponent> = await createFixture({
      tracks: [echo],
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    element(fixture).querySelectorAll<HTMLButtonElement>('.moderation__tab')[2]!.click();

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(
      TrackManagementPageActions.statusSelected({ status: TrackStatusEnum.APPROVED }),
    );
  });

  it('does not reload when the open tab is chosen again', async () => {
    const fixture: ComponentFixture<TrackManagementPageComponent> = await createFixture({
      tracks: [echo],
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    element(fixture).querySelectorAll<HTMLButtonElement>('.moderation__tab')[1]!.click();

    expect(dispatch).not.toHaveBeenCalled();
  });

  it('filters by the chosen genre', async () => {
    const fixture: ComponentFixture<TrackManagementPageComponent> = await createFixture({
      tracks: [echo],
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');
    const genreSelect: SelectFieldComponent<string> = fixture.debugElement.query(
      By.css('.moderation__genre'),
    ).componentInstance as SelectFieldComponent<string>;

    genreSelect.value.set('SYNTHWAVE');

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(
      TrackManagementPageActions.genreSelected({ genre: 'SYNTHWAVE' }),
    );
  });

  it('drops the genre filter when all genres are chosen', async () => {
    const fixture: ComponentFixture<TrackManagementPageComponent> = await createFixture({
      tracks: [echo],
    });
    const genreSelect: SelectFieldComponent<string> = fixture.debugElement.query(
      By.css('.moderation__genre'),
    ).componentInstance as SelectFieldComponent<string>;
    genreSelect.value.set('SYNTHWAVE');
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    genreSelect.value.set('');

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(
      TrackManagementPageActions.genreSelected({ genre: null }),
    );
  });

  it('searches for what the moderator types', async () => {
    const fixture: ComponentFixture<TrackManagementPageComponent> = await createFixture({
      tracks: [echo],
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');
    const search: HTMLInputElement = element(fixture).querySelector('.tracks-search__input')!;
    search.value = 'neon';

    search.dispatchEvent(new Event('input'));

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(
      TrackManagementPageActions.searchChanged({ search: 'neon' }),
    );
  });

  it('sorts by the chosen column', async () => {
    const fixture: ComponentFixture<TrackManagementPageComponent> = await createFixture({
      tracks: [echo],
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    element(fixture).querySelector<HTMLButtonElement>('.moderation-table__sort')!.click();

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(
      TrackManagementPageActions.sortSelected({ sort: ModerationTrackSortEnum.TITLE }),
    );
  });

  it('opens the chosen page and page size', async () => {
    const fixture: ComponentFixture<TrackManagementPageComponent> = await createFixture({
      tracks: [echo],
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');
    const pagination: TracksPaginationComponent = fixture.debugElement.query(
      By.directive(TracksPaginationComponent),
    ).componentInstance as TracksPaginationComponent;

    pagination.pageSelected.emit(2);
    pagination.pageSizeSelected.emit(20);

    expect(dispatch.mock.calls.map(([action]) => action)).toEqual([
      TrackManagementPageActions.pageSelected({ page: 2 }),
      TrackManagementPageActions.pageSizeSelected({ size: 20 }),
    ]);
  });

  it('opens the review of a clicked track and keeps it in the link', async () => {
    const fixture: ComponentFixture<TrackManagementPageComponent> = await createFixture({
      tracks: [echo],
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    element(fixture).querySelector<HTMLButtonElement>('.moderation-table__open')!.click();

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(
      TrackManagementPageActions.trackSelected({ trackId: 42 }),
    );
    expect(navigate).toHaveBeenCalledExactlyOnceWith(
      [],
      expect.objectContaining({ queryParams: { trackId: 42 }, replaceUrl: true }),
    );
  });

  it('closes the review and drops the track from the link', async () => {
    const fixture: ComponentFixture<TrackManagementPageComponent> = await createFixture({
      tracks: [echo],
      selectedTrackId: 42,
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    element(fixture).querySelector<HTMLButtonElement>('.review__close')!.click();

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(TrackManagementPageActions.reviewClosed());
    expect(navigate).toHaveBeenCalledExactlyOnceWith(
      [],
      expect.objectContaining({ queryParams: { trackId: null } }),
    );
  });

  it('shows the review panel next to the list while a track is selected', async () => {
    const fixture: ComponentFixture<TrackManagementPageComponent> = await createFixture({
      tracks: [echo],
      selectedTrackId: 42,
    });

    expect(element(fixture).querySelector('app-track-review-panel')).not.toBeNull();
    expect(element(fixture).querySelector('.moderation__layout--reviewing')).not.toBeNull();
  });

  it('passes the decisions of the review panel on to the state', async () => {
    const fixture: ComponentFixture<TrackManagementPageComponent> = await createFixture({
      tracks: [echo],
      selectedTrackId: 42,
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');
    const panel: TrackReviewPanelComponent = fixture.debugElement.query(
      By.directive(TrackReviewPanelComponent),
    ).componentInstance as TrackReviewPanelComponent;

    panel.approved.emit('Great mix');
    panel.rejected.emit({ reason: RejectionReasonEnum.OTHER, comment: 'Why' });
    panel.retried.emit();

    expect(dispatch.mock.calls.map(([action]) => action)).toEqual([
      TrackManagementPageActions.approveClicked({ trackId: 42, comment: 'Great mix' }),
      TrackManagementPageActions.rejectConfirmed({
        trackId: 42,
        decision: { reason: RejectionReasonEnum.OTHER, comment: 'Why' },
      }),
      TrackManagementPageActions.detailsRetryClicked(),
    ]);
  });

  it('offers to retry when the tracks could not be loaded', async () => {
    const fixture: ComponentFixture<TrackManagementPageComponent> = await createFixture({
      hasLoadFailed: true,
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    element(fixture).querySelector<HTMLButtonElement>('[role="alert"] button')!.click();

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(TrackManagementPageActions.retryClicked());
  });

  it('shows a loading skeleton before the first page arrives', async () => {
    const fixture: ComponentFixture<TrackManagementPageComponent> = await createFixture({
      tracks: null,
    });

    expect(element(fixture).querySelector('app-tracks-skeleton')).not.toBeNull();
  });

  it('says the queue is empty when no track has the status', async () => {
    const fixture: ComponentFixture<TrackManagementPageComponent> = await createFixture({
      tracks: [],
    });

    expect(element(fixture).querySelector('.empty__title')?.textContent.trim()).toBe(
      'Nothing here',
    );
  });

  it('says nothing matches when filters hide every track', async () => {
    const fixture: ComponentFixture<TrackManagementPageComponent> = await createFixture({
      tracks: [],
      hasFilters: true,
    });

    expect(element(fixture).querySelector('.empty__title')?.textContent.trim()).toBe(
      'No tracks match',
    );
  });
});
