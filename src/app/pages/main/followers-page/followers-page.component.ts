import { Component, computed, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { TracksSearchComponent } from '../../../features/components/tracks/tracks-search/tracks-search.component';
import { TracksSkeletonComponent } from '../../../features/components/tracks/tracks-skeleton/tracks-skeleton.component';
import { TracksPaginationComponent } from '../../../features/components/tracks/tracks-pagination/tracks-pagination.component';
import { FollowersTableComponent } from '../../../features/components/followers/followers-table/followers-table.component';
import { FollowersEmptyStateComponent } from '../../../features/components/followers/followers-empty-state/followers-empty-state.component';
import { UploadsPreferencesService } from '../../../features/services/uploads-preferences-service/uploads-preferences.service';
import { FollowersEmptyStateEnum } from '../../../features/enums/followers-empty-state.enum';
import { CompactNumberPipe } from '../../../shared/pipes/compact-number/compact-number.pipe';
import { TranslatePipe } from '../../../shared/pipes/translate/translate.pipe';
import { FollowersPageActions } from '../../../store/ui/followers-page.actions';
import { followersFeature } from '../../../store/followers/followers.feature';
import { SvgIconComponent } from '../../../shared/components/svg-icon/svg-icon.component';

import type { OnInit, Signal } from '@angular/core';
import type { FollowersSortEnum } from '../../../core/enums/followers-sort.enum';
import type { SortDirectionEnum } from '../../../core/enums/sort-direction.enum';
import type { IFollowerRow } from '../../../features/models/follower-row.model';

@Component({
  selector: 'app-followers-page',
  templateUrl: './followers-page.component.html',
  styleUrl: './followers-page.component.scss',
  imports: [
    SvgIconComponent,
    TracksSearchComponent,
    TracksSkeletonComponent,
    TracksPaginationComponent,
    FollowersTableComponent,
    FollowersEmptyStateComponent,
    CompactNumberPipe,
    TranslatePipe,
  ],
})
export class FollowersPageComponent implements OnInit {
  private readonly store: Store = inject(Store);

  private readonly preferences: UploadsPreferencesService = inject(UploadsPreferencesService);

  protected readonly rows: Signal<readonly IFollowerRow[] | null> = this.store.selectSignal(
    followersFeature.selectRows,
  );

  protected readonly search: Signal<string> = this.store.selectSignal(
    followersFeature.selectSearch,
  );

  protected readonly page: Signal<number> = this.store.selectSignal(followersFeature.selectPage);

  protected readonly pageSize: Signal<number> = this.store.selectSignal(
    followersFeature.selectPageSize,
  );

  protected readonly sort: Signal<FollowersSortEnum> = this.store.selectSignal(
    followersFeature.selectSort,
  );

  protected readonly direction: Signal<SortDirectionEnum> = this.store.selectSignal(
    followersFeature.selectDirection,
  );

  protected readonly isLoading: Signal<boolean> = this.store.selectSignal(
    followersFeature.selectIsLoading,
  );

  protected readonly emptyState: Signal<FollowersEmptyStateEnum | null> = this.store.selectSignal(
    followersFeature.selectEmptyState,
  );

  protected readonly totalElements: Signal<number> = this.store.selectSignal(
    followersFeature.selectTotalElements,
  );

  protected readonly totalPages: Signal<number> = this.store.selectSignal(
    followersFeature.selectTotalPages,
  );

  protected readonly visiblePages: Signal<number[]> = this.store.selectSignal(
    followersFeature.selectVisiblePages,
  );

  protected readonly rangeStart: Signal<number> = this.store.selectSignal(
    followersFeature.selectRangeStart,
  );

  protected readonly rangeEnd: Signal<number> = this.store.selectSignal(
    followersFeature.selectRangeEnd,
  );

  protected readonly hasFollowers: Signal<boolean> = computed<boolean>(
    () => this.emptyState() !== FollowersEmptyStateEnum.NO_FOLLOWERS,
  );

  protected readonly isFirstLoad: Signal<boolean> = computed<boolean>(
    () => this.rows() === null && this.emptyState() === null,
  );

  public ngOnInit(): void {
    this.store.dispatch(FollowersPageActions.opened({ pageSize: this.preferences.readPageSize() }));
  }

  public onSearch(search: string): void {
    this.store.dispatch(FollowersPageActions.searchChanged({ search: search }));
  }

  public onSearchReset(): void {
    this.store.dispatch(FollowersPageActions.searchReset());
  }

  public onSortSelect(sort: FollowersSortEnum): void {
    this.store.dispatch(FollowersPageActions.sortSelected({ sort: sort }));
  }

  public onPageSelect(page: number): void {
    this.store.dispatch(FollowersPageActions.pageSelected({ page: page }));
  }

  public onPageSizeSelect(size: number): void {
    this.store.dispatch(FollowersPageActions.pageSizeSelected({ size: size }));
  }

  public onRetry(): void {
    this.store.dispatch(FollowersPageActions.retryClicked());
  }

  public onFollow(publicId: string): void {
    this.store.dispatch(FollowersPageActions.followClicked({ publicId: publicId }));
  }

  public onUnfollow(publicId: string): void {
    this.store.dispatch(FollowersPageActions.unfollowClicked({ publicId: publicId }));
  }
}
