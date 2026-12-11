import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import { filter } from 'rxjs';
import { TrackReportStatusEnum } from '../../../core/enums/track-report-status.enum';
import { ModerationReportsTableComponent } from '../../../features/components/moderation/moderation-reports-table/moderation-reports-table.component';
import { TracksPaginationComponent } from '../../../features/components/tracks/tracks-pagination/tracks-pagination.component';
import { TracksSkeletonComponent } from '../../../features/components/tracks/tracks-skeleton/tracks-skeleton.component';
import { REPORT_STATUS_TABS } from '../../../features/constants/moderation.constant';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { TranslatePipe } from '../../../shared/pipes/translate/translate.pipe';
import { ModalService } from '../../../shared/services/modal-service/modal.service';
import { moderationReportsFeature } from '../../../store/moderation-reports/moderation-reports.feature';
import { ModerationReportsPageActions } from '../../../store/ui/moderation-reports-page.actions';
import { SvgIconComponent } from '../../../shared/components/svg-icon/svg-icon.component';

import type { OnInit, Signal } from '@angular/core';
import type { IModerationReport } from '../../../core/models/moderation.model';
import type { IReportStatusTab } from '../../../features/models/moderation-view.model';

@Component({
  selector: 'app-moderation-reports-page',
  templateUrl: './moderation-reports-page.component.html',
  styleUrl: './moderation-reports-page.component.scss',
  imports: [
    SvgIconComponent,
    ModerationReportsTableComponent,
    TracksPaginationComponent,
    TracksSkeletonComponent,
    ButtonComponent,
    EmptyStateComponent,
    TranslatePipe,
  ],
})
export class ModerationReportsPageComponent implements OnInit {
  private readonly store: Store = inject(Store);

  private readonly modalService: ModalService = inject(ModalService);

  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  protected readonly tabs: readonly IReportStatusTab[] = REPORT_STATUS_TABS;

  protected readonly reports: Signal<readonly IModerationReport[] | null> = this.store.selectSignal(
    moderationReportsFeature.selectReports,
  );

  protected readonly status: Signal<TrackReportStatusEnum> = this.store.selectSignal(
    moderationReportsFeature.selectStatus,
  );

  protected readonly page: Signal<number> = this.store.selectSignal(
    moderationReportsFeature.selectPage,
  );

  protected readonly pageSize: Signal<number> = this.store.selectSignal(
    moderationReportsFeature.selectPageSize,
  );

  protected readonly totalElements: Signal<number> = this.store.selectSignal(
    moderationReportsFeature.selectTotalElements,
  );

  protected readonly totalPages: Signal<number> = this.store.selectSignal(
    moderationReportsFeature.selectTotalPages,
  );

  protected readonly visiblePages: Signal<number[]> = this.store.selectSignal(
    moderationReportsFeature.selectVisiblePages,
  );

  protected readonly rangeStart: Signal<number> = this.store.selectSignal(
    moderationReportsFeature.selectRangeStart,
  );

  protected readonly rangeEnd: Signal<number> = this.store.selectSignal(
    moderationReportsFeature.selectRangeEnd,
  );

  protected readonly isLoading: Signal<boolean> = this.store.selectSignal(
    moderationReportsFeature.selectIsLoading,
  );

  protected readonly hasLoadFailed: Signal<boolean> = this.store.selectSignal(
    moderationReportsFeature.selectHasLoadFailed,
  );

  protected readonly openStatus: TrackReportStatusEnum = TrackReportStatusEnum.OPEN;

  public ngOnInit(): void {
    this.store.dispatch(ModerationReportsPageActions.opened());
  }

  public onStatusSelect(status: TrackReportStatusEnum): void {
    if (status !== this.status()) {
      this.store.dispatch(ModerationReportsPageActions.statusSelected({ status: status }));
    }
  }

  public onPageSelect(page: number): void {
    this.store.dispatch(ModerationReportsPageActions.pageSelected({ page: page }));
  }

  public onPageSizeSelect(size: number): void {
    this.store.dispatch(ModerationReportsPageActions.pageSizeSelected({ size: size }));
  }

  public onRetry(): void {
    this.store.dispatch(ModerationReportsPageActions.retryClicked());
  }

  public onDismiss(report: IModerationReport): void {
    this.modalService
      .confirm(
        {
          message: 'moderationReports.dismissConfirm',
          description: 'moderationReports.dismissDescription',
          confirmText: 'moderationReports.actions.dismiss',
          messageParams: { title: report.track.title },
        },
        { title: 'moderationReports.dismissTitle', icon: 'bx-x-circle' },
      )
      .pipe(filter(Boolean), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.store.dispatch(ModerationReportsPageActions.dismissConfirmed({ reportId: report.id }));
      });
  }
}
