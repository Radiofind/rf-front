import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Constants } from '../../../core/constants/constants';
import { ModerationTracksTableComponent } from '../../../features/components/moderation/moderation-tracks-table/moderation-tracks-table.component';
import { TrackReviewPanelComponent } from '../../../features/components/moderation/track-review-panel/track-review-panel.component';
import { TracksPaginationComponent } from '../../../features/components/tracks/tracks-pagination/tracks-pagination.component';
import { TracksSearchComponent } from '../../../features/components/tracks/tracks-search/tracks-search.component';
import { TracksSkeletonComponent } from '../../../features/components/tracks/tracks-skeleton/tracks-skeleton.component';
import { GENRE_LABELS } from '../../../features/constants/my-uploads.constant';
import {
  MODERATION_KPIS,
  MODERATION_STATUS_TABS,
} from '../../../features/constants/moderation.constant';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { SelectFieldComponent } from '../../../shared/components/select-field/select-field.component';
import { CompactNumberPipe } from '../../../shared/pipes/compact-number/compact-number.pipe';
import { TranslatePipe } from '../../../shared/pipes/translate/translate.pipe';
import { TranslationService } from '../../../shared/services/translation-service/translation.service';
import { trackManagementFeature } from '../../../store/track-management/track-management.feature';
import { TrackManagementPageActions } from '../../../store/ui/track-management-page.actions';
import { SvgIconComponent } from '../../../shared/components/svg-icon/svg-icon.component';

import type { OnInit, Signal } from '@angular/core';
import type { ModerationTrackSortEnum } from '../../../core/enums/moderation-track-sort.enum';
import type { SortDirectionEnum } from '../../../core/enums/sort-direction.enum';
import type {
  IModerationOverview,
  IModerationTrack,
  IModerationTrackDetails,
} from '../../../core/models/moderation.model';
import type { TrackStatus } from '../../../core/types/track-status.type';
import type { TranslationKey } from '../../../core/types/translation.type';
import type {
  IModerationKpi,
  IModerationStatusTab,
  IRejectionDecision,
} from '../../../features/models/moderation-view.model';
import type { ISelectOption } from '../../../shared/models/select-option.model';

@Component({
  selector: 'app-track-management-page',
  templateUrl: './track-management-page.component.html',
  styleUrl: './track-management-page.component.scss',
  imports: [
    SvgIconComponent,
    ModerationTracksTableComponent,
    TrackReviewPanelComponent,
    TracksPaginationComponent,
    TracksSearchComponent,
    TracksSkeletonComponent,
    ButtonComponent,
    EmptyStateComponent,
    SelectFieldComponent,
    CompactNumberPipe,
    TranslatePipe,
  ],
})
export class TrackManagementPageComponent implements OnInit {
  private readonly store: Store = inject(Store);

  private readonly router: Router = inject(Router);

  private readonly route: ActivatedRoute = inject(ActivatedRoute);

  private readonly translationService: TranslationService = inject(TranslationService);

  protected readonly kpis: readonly IModerationKpi[] = MODERATION_KPIS;

  protected readonly tabs: readonly IModerationStatusTab[] = MODERATION_STATUS_TABS;

  protected readonly tracks: Signal<readonly IModerationTrack[] | null> = this.store.selectSignal(
    trackManagementFeature.selectTracks,
  );

  protected readonly overview: Signal<IModerationOverview | null> = this.store.selectSignal(
    trackManagementFeature.selectOverview,
  );

  protected readonly status: Signal<TrackStatus | null> = this.store.selectSignal(
    trackManagementFeature.selectStatus,
  );

  protected readonly search: Signal<string> = this.store.selectSignal(
    trackManagementFeature.selectSearch,
  );

  protected readonly genre: Signal<string | null> = this.store.selectSignal(
    trackManagementFeature.selectGenre,
  );

  protected readonly sort: Signal<ModerationTrackSortEnum> = this.store.selectSignal(
    trackManagementFeature.selectSort,
  );

  protected readonly direction: Signal<SortDirectionEnum> = this.store.selectSignal(
    trackManagementFeature.selectDirection,
  );

  protected readonly page: Signal<number> = this.store.selectSignal(
    trackManagementFeature.selectPage,
  );

  protected readonly pageSize: Signal<number> = this.store.selectSignal(
    trackManagementFeature.selectPageSize,
  );

  protected readonly totalElements: Signal<number> = this.store.selectSignal(
    trackManagementFeature.selectTotalElements,
  );

  protected readonly totalPages: Signal<number> = this.store.selectSignal(
    trackManagementFeature.selectTotalPages,
  );

  protected readonly visiblePages: Signal<number[]> = this.store.selectSignal(
    trackManagementFeature.selectVisiblePages,
  );

  protected readonly rangeStart: Signal<number> = this.store.selectSignal(
    trackManagementFeature.selectRangeStart,
  );

  protected readonly rangeEnd: Signal<number> = this.store.selectSignal(
    trackManagementFeature.selectRangeEnd,
  );

  protected readonly isLoading: Signal<boolean> = this.store.selectSignal(
    trackManagementFeature.selectIsLoading,
  );

  protected readonly hasLoadFailed: Signal<boolean> = this.store.selectSignal(
    trackManagementFeature.selectHasLoadFailed,
  );

  protected readonly hasFilters: Signal<boolean> = this.store.selectSignal(
    trackManagementFeature.selectHasFilters,
  );

  protected readonly selectedTrackId: Signal<number | null> = this.store.selectSignal(
    trackManagementFeature.selectSelectedTrackId,
  );

  protected readonly details: Signal<IModerationTrackDetails | null> = this.store.selectSignal(
    trackManagementFeature.selectDetails,
  );

  protected readonly isDetailsLoading: Signal<boolean> = this.store.selectSignal(
    trackManagementFeature.selectIsDetailsLoading,
  );

  protected readonly hasDetailsFailed: Signal<boolean> = this.store.selectSignal(
    trackManagementFeature.selectHasDetailsFailed,
  );

  protected readonly isDeciding: Signal<boolean> = this.store.selectSignal(
    trackManagementFeature.selectIsDeciding,
  );

  protected readonly genreOptions: Signal<readonly ISelectOption<string>[]> = computed<
    readonly ISelectOption<string>[]
  >(() =>
    this.translationService.translateOptions<string>([
      { value: Constants.EMPTY_STRING, label: 'moderation.allGenres' },
      ...Array.from(
        GENRE_LABELS,
        ([value, label]: [string, TranslationKey]): ISelectOption<string, TranslationKey> => ({
          value: value,
          label: label,
        }),
      ),
    ]),
  );

  protected readonly isFirstLoad: Signal<boolean> = computed<boolean>(
    () => this.tracks() === null && !this.hasLoadFailed(),
  );

  public ngOnInit(): void {
    const trackId: number = Number(
      this.route.snapshot.queryParamMap.get(Constants.TRACK_ID_QUERY_PARAM),
    );

    this.store.dispatch(
      TrackManagementPageActions.opened({
        trackId: Number.isInteger(trackId) && trackId > Constants.ZERO ? trackId : null,
      }),
    );
  }

  public onStatusSelect(status: TrackStatus | null): void {
    if (status !== this.status()) {
      this.store.dispatch(TrackManagementPageActions.statusSelected({ status: status }));
    }
  }

  public onSearch(search: string): void {
    this.store.dispatch(TrackManagementPageActions.searchChanged({ search: search }));
  }

  public onGenreSelect(genre: string): void {
    this.store.dispatch(TrackManagementPageActions.genreSelected({ genre: genre || null }));
  }

  public onSortSelect(sort: ModerationTrackSortEnum): void {
    this.store.dispatch(TrackManagementPageActions.sortSelected({ sort: sort }));
  }

  public onPageSelect(page: number): void {
    this.store.dispatch(TrackManagementPageActions.pageSelected({ page: page }));
  }

  public onPageSizeSelect(size: number): void {
    this.store.dispatch(TrackManagementPageActions.pageSizeSelected({ size: size }));
  }

  public onRetry(): void {
    this.store.dispatch(TrackManagementPageActions.retryClicked());
  }

  public onTrackSelect(trackId: number): void {
    this.store.dispatch(TrackManagementPageActions.trackSelected({ trackId: trackId }));
    this.syncSelectionToUrl(trackId);
  }

  public onReviewClose(): void {
    this.store.dispatch(TrackManagementPageActions.reviewClosed());
    this.syncSelectionToUrl(null);
  }

  public onDetailsRetry(): void {
    this.store.dispatch(TrackManagementPageActions.detailsRetryClicked());
  }

  public onApprove(trackId: number, comment: string | null): void {
    this.store.dispatch(
      TrackManagementPageActions.approveClicked({ trackId: trackId, comment: comment }),
    );
  }

  public onReject(trackId: number, decision: IRejectionDecision): void {
    this.store.dispatch(
      TrackManagementPageActions.rejectConfirmed({ trackId: trackId, decision: decision }),
    );
  }

  private syncSelectionToUrl(trackId: number | null): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { [Constants.TRACK_ID_QUERY_PARAM]: trackId },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
