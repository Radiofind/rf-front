import { Component, inject } from '@angular/core';
import { DIALOG_DATA } from '@angular/cdk/dialog';
import { rxResource } from '@angular/core/rxjs-interop';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { SpinnerComponent } from '../../../shared/components/spinner/spinner.component';
import { TranslatePipe } from '../../../shared/pipes/translate/translate.pipe';
import { DateTimePipe } from '../../../shared/pipes/date-time/date-time.pipe';
import { TrackService } from '../../services/track-service/track.service';
import { REJECTION_REASON_LABELS } from '../../constants/moderation.constant';
import { SvgIconComponent } from '../../../shared/components/svg-icon/svg-icon.component';

import type { ResourceRef } from '@angular/core';
import type { IRejectionReason } from '../../../core/models/track.model';
import type { ITrackDialogData } from '../../models/track-dialog.model';
import type { RejectionReasonEnum } from '../../../core/enums/rejection-reason.enum';
import type { TranslationKey } from '../../../core/types/translation.type';

@Component({
  selector: 'app-rejection-reason-modal',
  imports: [SvgIconComponent, ButtonComponent, SpinnerComponent, TranslatePipe, DateTimePipe],
  templateUrl: './rejection-reason-modal.component.html',
  styleUrl: './rejection-reason-modal.component.scss',
})
export class RejectionReasonModalComponent {
  private readonly trackService: TrackService = inject(TrackService);

  protected readonly data: ITrackDialogData = inject<ITrackDialogData>(DIALOG_DATA);

  protected readonly reason: ResourceRef<IRejectionReason | undefined> = rxResource({
    params: () => this.data.trackId,
    stream: ({ params }: { params: number }) => this.trackService.getRejectionReason(params),
  });

  protected reasonLabel(reason: RejectionReasonEnum): TranslationKey {
    return REJECTION_REASON_LABELS[reason];
  }
}
