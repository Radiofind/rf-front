import { Component, computed, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Constants } from '../../../core/constants/constants';
import { TracksTableComponent } from '../../../features/components/tracks/tracks-table/tracks-table.component';
import { TracksSearchComponent } from '../../../features/components/tracks/tracks-search/tracks-search.component';
import { TracksSkeletonComponent } from '../../../features/components/tracks/tracks-skeleton/tracks-skeleton.component';
import { TracksPaginationComponent } from '../../../features/components/tracks/tracks-pagination/tracks-pagination.component';
import { OverviewEmptyStateComponent } from '../../../features/components/overview/overview-empty-state/overview-empty-state.component';
import { OverviewTrackActionsService } from '../../../features/services/overview-track-actions-service/overview-track-actions.service';
import { UploadsPreferencesService } from '../../../features/services/uploads-preferences-service/uploads-preferences.service';
import { OverviewEmptyStateEnum } from '../../../features/enums/overview-empty-state.enum';
import { OVERVIEW_TABLE_CONFIG } from '../../../features/constants/overview.constant';
import { TranslatePipe } from '../../../shared/pipes/translate/translate.pipe';
import { OverviewPageActions } from '../../../store/ui/overview-page.actions';
import { overviewFeature } from '../../../store/overview/overview.feature';
import { playerFeature } from '../../../store/player/player.feature';
import { settingsFeature } from '../../../store/settings/settings.feature';
import { SvgIconComponent } from '../../../shared/components/svg-icon/svg-icon.component';

import type { OnInit, Signal } from '@angular/core';
import type { CatalogSortEnum } from '../../../core/enums/catalog-sort.enum';
import type { SortDirectionEnum } from '../../../core/enums/sort-direction.enum';
import type { IPlayerTrack } from '../../../core/models/player.model';
import type { IGeneralSettings } from '../../../core/models/settings.model';
import type { ITrack } from '../../../core/models/track.model';
import type { ITrackActionRequest } from '../../../features/models/track-action-option.model';
import type { ITracksTableConfig } from '../../../features/models/tracks-table.model';

@Component({
  selector: 'app-overview-page',
  templateUrl: './overview-page.component.html',
  styleUrl: './overview-page.component.scss',
  imports: [
    SvgIconComponent,
    TracksTableComponent,
    TracksSearchComponent,
    TracksSkeletonComponent,
    TracksPaginationComponent,
    OverviewEmptyStateComponent,
    TranslatePipe,
  ],
})
export class OverviewPageComponent implements OnInit {
  private readonly store: Store = inject(Store);

  private readonly preferences: UploadsPreferencesService = inject(UploadsPreferencesService);

  private readonly trackActions: OverviewTrackActionsService = inject(OverviewTrackActionsService);

  private readonly playerQueue: Signal<IPlayerTrack[]> = this.store.selectSignal(
    overviewFeature.selectPlayerQueue,
  );

  private readonly currentTrack: Signal<IPlayerTrack | null> = this.store.selectSignal(
    playerFeature.selectCurrentTrack,
  );

  private readonly settings: Signal<IGeneralSettings> = this.store.selectSignal(
    settingsFeature.selectSettings,
  );

  protected readonly tableConfig: ITracksTableConfig<CatalogSortEnum> = OVERVIEW_TABLE_CONFIG;

  protected readonly tracks: Signal<readonly ITrack[] | null> = this.store.selectSignal(
    overviewFeature.selectTracks,
  );

  protected readonly search: Signal<string> = this.store.selectSignal(overviewFeature.selectSearch);

  protected readonly page: Signal<number> = this.store.selectSignal(overviewFeature.selectPage);

  protected readonly pageSize: Signal<number> = this.store.selectSignal(
    overviewFeature.selectPageSize,
  );

  protected readonly sort: Signal<CatalogSortEnum> = this.store.selectSignal(
    overviewFeature.selectSort,
  );

  protected readonly direction: Signal<SortDirectionEnum> = this.store.selectSignal(
    overviewFeature.selectDirection,
  );

  protected readonly isLoading: Signal<boolean> = this.store.selectSignal(
    overviewFeature.selectIsLoading,
  );

  protected readonly emptyState: Signal<OverviewEmptyStateEnum | null> = this.store.selectSignal(
    overviewFeature.selectEmptyState,
  );

  protected readonly totalElements: Signal<number> = this.store.selectSignal(
    overviewFeature.selectTotalElements,
  );

  protected readonly totalPages: Signal<number> = this.store.selectSignal(
    overviewFeature.selectTotalPages,
  );

  protected readonly visiblePages: Signal<number[]> = this.store.selectSignal(
    overviewFeature.selectVisiblePages,
  );

  protected readonly rangeStart: Signal<number> = this.store.selectSignal(
    overviewFeature.selectRangeStart,
  );

  protected readonly rangeEnd: Signal<number> = this.store.selectSignal(
    overviewFeature.selectRangeEnd,
  );

  protected readonly isPlaying: Signal<boolean> = this.store.selectSignal(
    playerFeature.selectIsPlaying,
  );

  protected readonly canPlay: Signal<boolean> = computed<boolean>(() => !this.settings().radioMode);

  protected readonly currentTrackId: Signal<number | null> = computed<number | null>(
    () => this.currentTrack()?.id ?? null,
  );

  protected readonly hasToolbar: Signal<boolean> = computed<boolean>(
    () => this.emptyState() !== OverviewEmptyStateEnum.EMPTY_CATALOG,
  );

  protected readonly isFirstLoad: Signal<boolean> = computed<boolean>(
    () => this.tracks() === null && this.emptyState() === null,
  );

  public ngOnInit(): void {
    this.store.dispatch(OverviewPageActions.opened({ pageSize: this.preferences.readPageSize() }));
  }

  public onSearch(search: string): void {
    this.store.dispatch(OverviewPageActions.searchChanged({ search: search }));
  }

  public onSearchReset(): void {
    this.store.dispatch(OverviewPageActions.searchReset());
  }

  public onPageSizeSelect(size: number): void {
    this.store.dispatch(OverviewPageActions.pageSizeSelected({ size: size }));
  }

  public onSortSelect(sort: CatalogSortEnum): void {
    this.store.dispatch(OverviewPageActions.sortSelected({ sort: sort }));
  }

  public onRetry(): void {
    this.store.dispatch(OverviewPageActions.retryClicked());
  }

  public onPageSelect(page: number): void {
    this.store.dispatch(OverviewPageActions.pageSelected({ page: page }));
  }

  public onTrackAction({ track, action }: ITrackActionRequest): void {
    this.trackActions.run(track, action);
  }

  public onPlayToggle(track: ITrack): void {
    if (!this.canPlay()) {
      return;
    }

    if (this.currentTrackId() === track.id) {
      this.store.dispatch(OverviewPageActions.playbackToggled());
      return;
    }

    const queue: IPlayerTrack[] = this.playerQueue();
    const startIndex: number = queue.findIndex((item: IPlayerTrack) => item.id === track.id);

    if (startIndex !== Constants.NOT_FOUND_INDEX) {
      this.store.dispatch(
        OverviewPageActions.trackPlayed({ queue: queue, startIndex: startIndex }),
      );
    }
  }
}
