import {
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import { Constants } from '../../../../core/constants/constants';
import { Links } from '../../../../core/constants/links';
import { ModalSizeEnum } from '../../../../core/enums/modal-size.enum';
import { TrackStatusEnum } from '../../../../core/enums/track-status.enum';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { InputFieldComponent } from '../../../../shared/components/input-field/input-field.component';
import { SpinnerComponent } from '../../../../shared/components/spinner/spinner.component';
import { formatFileSize } from '../../../../shared/helpers/number/number.helpers';
import { formatPlaybackTime } from '../../../../shared/helpers/player/player.helpers';
import { DateTimePipe } from '../../../../shared/pipes/date-time/date-time.pipe';
import { PercentValuePipe } from '../../../../shared/pipes/percent-value/percent-value.pipe';
import { TranslatePipe } from '../../../../shared/pipes/translate/translate.pipe';
import { ModalService } from '../../../../shared/services/modal-service/modal.service';
import { TranslationService } from '../../../../shared/services/translation-service/translation.service';
import { RejectTrackModalComponent } from '../../../dialogs/reject-track-modal/reject-track-modal.component';
import { GENRE_LABELS } from '../../../constants/my-uploads.constant';
import {
  MODERATION_COMMENT_MAX_LENGTH,
  MODERATION_COMMENT_ROWS,
  MODERATION_STATUS_LABELS,
  REJECTION_REASON_LABELS,
  REVIEW_DECISION_LABELS,
  REVIEW_FLAG_LABELS,
} from '../../../constants/moderation.constant';
import { ReviewAudioComponent } from '../review-audio/review-audio.component';
import { SvgIconComponent } from '../../../../shared/components/svg-icon/svg-icon.component';

import type { InputSignal, OutputEmitterRef, Signal, WritableSignal } from '@angular/core';
import type { RejectionReasonEnum } from '../../../../core/enums/rejection-reason.enum';
import type { ReviewDecisionEnum } from '../../../../core/enums/review-decision.enum';
import type { ReviewFlagTypeEnum } from '../../../../core/enums/review-flag-type.enum';
import type { IModerationTrackDetails } from '../../../../core/models/moderation.model';
import type { TrackStatus } from '../../../../core/types/track-status.type';
import type { TranslationKey } from '../../../../core/types/translation.type';
import type {
  IRejectionDecision,
  IRejectTrackDialogData,
} from '../../../models/moderation-view.model';

@Component({
  selector: 'app-track-review-panel',
  templateUrl: './track-review-panel.component.html',
  styleUrl: './track-review-panel.component.scss',
  imports: [
    SvgIconComponent,
    RouterLink,
    ButtonComponent,
    InputFieldComponent,
    SpinnerComponent,
    ReviewAudioComponent,
    TranslatePipe,
    DateTimePipe,
    PercentValuePipe,
  ],
})
export class TrackReviewPanelComponent {
  private readonly modalService: ModalService = inject(ModalService);

  private readonly translationService: TranslationService = inject(TranslationService);

  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  public readonly details: InputSignal<IModerationTrackDetails | null> =
    input<IModerationTrackDetails | null>(null);

  public readonly isLoading: InputSignal<boolean> = input<boolean>(false);

  public readonly hasFailed: InputSignal<boolean> = input<boolean>(false);

  public readonly isDeciding: InputSignal<boolean> = input<boolean>(false);

  public readonly closed: OutputEmitterRef<void> = output();

  public readonly retried: OutputEmitterRef<void> = output();

  public readonly approved: OutputEmitterRef<string | null> = output<string | null>();

  public readonly rejected: OutputEmitterRef<IRejectionDecision> = output<IRejectionDecision>();

  protected readonly comment: WritableSignal<string> = linkedSignal<number | null, string>({
    source: () => this.details()?.id ?? null,
    computation: () => Constants.EMPTY_STRING,
  });

  protected readonly commentLimit: number = MODERATION_COMMENT_MAX_LENGTH;

  protected readonly commentRows: number = MODERATION_COMMENT_ROWS;

  protected readonly canApprove: Signal<boolean> = computed<boolean>(
    () => this.details()?.status === TrackStatusEnum.PENDING_REVIEW,
  );

  protected readonly isPublished: Signal<boolean> = computed<boolean>(
    () => this.details()?.status === TrackStatusEnum.APPROVED,
  );

  protected readonly canDecide: Signal<boolean> = computed<boolean>(
    () => this.canApprove() || this.isPublished(),
  );

  protected readonly isCommentTooLong: Signal<boolean> = computed<boolean>(
    () => this.comment().length > MODERATION_COMMENT_MAX_LENGTH,
  );

  protected statusLabel(status: TrackStatus): TranslationKey {
    return MODERATION_STATUS_LABELS[status];
  }

  protected genreLabel(genre: string): TranslationKey | null {
    return GENRE_LABELS.get(genre) ?? null;
  }

  protected flagLabel(type: ReviewFlagTypeEnum): TranslationKey {
    return REVIEW_FLAG_LABELS[type];
  }

  protected decisionLabel(decision: ReviewDecisionEnum): TranslationKey {
    return REVIEW_DECISION_LABELS[decision];
  }

  protected reasonLabel(reason: RejectionReasonEnum): TranslationKey {
    return REJECTION_REASON_LABELS[reason];
  }

  protected fileSize(bytes: number): string {
    return formatFileSize(bytes, this.translationService.locale());
  }

  protected durationLabel(seconds: number | null): string {
    return seconds === null ? Constants.EMPTY_VALUE_DASH : formatPlaybackTime(seconds);
  }

  protected profileLink(publicId: string): string {
    return Links.userProfileUrl(publicId);
  }

  protected readonly reportsLink: string = `/${Links.MODERATION_REPORTS_URL}`;

  public onApprove(): void {
    this.approved.emit(this.comment().trim() || null);
  }

  public onReject(): void {
    const details: IModerationTrackDetails | null = this.details();

    if (!details) {
      return;
    }

    this.modalService
      .open<IRejectionDecision, IRejectTrackDialogData, RejectTrackModalComponent>(
        RejectTrackModalComponent,
        {
          title: this.isPublished() ? 'moderation.actions.unpublish' : 'moderation.actions.reject',
          icon: 'bx-message-x',
          size: ModalSizeEnum.MEDIUM,
          data: {
            title: details.title,
            artistName: details.artistName,
            comment: this.comment().trim(),
            isTakedown: this.isPublished(),
          },
        },
      )
      .closed.pipe(
        filter((decision: IRejectionDecision | undefined): decision is IRejectionDecision =>
          Boolean(decision),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((decision: IRejectionDecision) => {
        this.rejected.emit(decision);
      });
  }
}
