import { DestroyRef, inject, Service } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { filter } from 'rxjs';
import { Links } from '../../../core/constants/links';
import { ModalSizeEnum } from '../../../core/enums/modal-size.enum';
import { TrackActionEnum } from '../../../core/enums/track-action.enum';
import { ModalService } from '../../../shared/services/modal-service/modal.service';
import { OverviewPageActions } from '../../../store/ui/overview-page.actions';
import { TrackDetailsModalComponent } from '../../dialogs/track-details-modal/track-details-modal.component';
import { ReportTrackModalComponent } from '../../dialogs/report-track-modal/report-track-modal.component';
import { TrackDetailsSourceEnum } from '../../enums/track-details-source.enum';
import { TRACK_ACTION_OPTIONS } from '../../constants/my-uploads.constant';
import { TrackDownloadService } from '../track-download-service/track-download.service';

import type { ITrack } from '../../../core/models/track.model';
import type {
  ITrackDetailsDialogData,
  ITrackReportDialogData,
} from '../../models/track-dialog.model';

@Service()
export class OverviewTrackActionsService {
  private readonly store: Store = inject(Store);

  private readonly modalService: ModalService = inject(ModalService);

  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  private readonly trackDownload: TrackDownloadService = inject(TrackDownloadService);

  private readonly router: Router = inject(Router);

  private readonly handlers: Readonly<Partial<Record<TrackActionEnum, (track: ITrack) => void>>> = {
    [TrackActionEnum.DETAILS]: (track: ITrack) => {
      this.openDetails(track);
    },
    [TrackActionEnum.GO_TO_ARTIST_PROFILE]: (track: ITrack) => {
      void this.router.navigateByUrl(Links.userProfileUrl(track.artistPublicId));
    },
    [TrackActionEnum.ADD_TO_LIBRARY]: (track: ITrack) => {
      this.store.dispatch(OverviewPageActions.libraryToggled({ trackId: track.id, liked: true }));
    },
    [TrackActionEnum.REMOVE_FROM_LIBRARY]: (track: ITrack) => {
      this.store.dispatch(OverviewPageActions.libraryToggled({ trackId: track.id, liked: false }));
    },
    [TrackActionEnum.DOWNLOAD]: (track: ITrack) => {
      this.trackDownload.download(track);
    },
    [TrackActionEnum.REPORT]: (track: ITrack) => {
      this.openReport(track);
    },
  };

  public run(track: ITrack, action: TrackActionEnum): void {
    this.handlers[action]?.(track);
  }

  private openDetails(track: ITrack): void {
    this.modalService.open<boolean, ITrackDetailsDialogData, TrackDetailsModalComponent>(
      TrackDetailsModalComponent,
      {
        title: TRACK_ACTION_OPTIONS[TrackActionEnum.DETAILS].label,
        iconClass: TRACK_ACTION_OPTIONS[TrackActionEnum.DETAILS].iconClass,
        size: ModalSizeEnum.LARGE,
        data: { trackId: track.id, isEditing: false, source: TrackDetailsSourceEnum.LISTENER },
      },
    );
  }

  private openReport(track: ITrack): void {
    this.modalService
      .open<boolean, ITrackReportDialogData, ReportTrackModalComponent>(ReportTrackModalComponent, {
        title: TRACK_ACTION_OPTIONS[TrackActionEnum.REPORT].label,
        iconClass: TRACK_ACTION_OPTIONS[TrackActionEnum.REPORT].iconClass,
        size: ModalSizeEnum.MEDIUM,
        data: { trackId: track.id, title: track.title, artistName: track.artistName },
      })
      .closed.pipe(filter(Boolean), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.store.dispatch(OverviewPageActions.trackReported());
      });
  }
}
