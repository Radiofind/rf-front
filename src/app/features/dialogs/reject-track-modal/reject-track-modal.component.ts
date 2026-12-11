import { Component, computed, inject, signal } from '@angular/core';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { InputFieldComponent } from '../../../shared/components/input-field/input-field.component';
import { SelectFieldComponent } from '../../../shared/components/select-field/select-field.component';
import { TranslatePipe } from '../../../shared/pipes/translate/translate.pipe';
import { TranslationService } from '../../../shared/services/translation-service/translation.service';
import { rejectTrackFormSchema } from '../../schemas/reject-track/reject-track.schema';
import {
  MODERATION_COMMENT_MAX_LENGTH,
  REJECTION_COMMENT_ROWS,
  REJECTION_REASON_OPTIONS,
} from '../../constants/moderation.constant';
import { Constants } from '../../../core/constants/constants';
import { SvgIconComponent } from '../../../shared/components/svg-icon/svg-icon.component';

import type { Signal, WritableSignal } from '@angular/core';
import type { FieldTree } from '@angular/forms/signals';
import type { RejectionReasonEnum } from '../../../core/enums/rejection-reason.enum';
import type { ISelectOption } from '../../../shared/models/select-option.model';
import type {
  IRejectionDecision,
  IRejectTrackDialogData,
  IRejectTrackForm,
} from '../../models/moderation-view.model';

@Component({
  selector: 'app-reject-track-modal',
  imports: [
    SvgIconComponent,
    FormRoot,
    FormField,
    ButtonComponent,
    InputFieldComponent,
    SelectFieldComponent,
    TranslatePipe,
  ],
  templateUrl: './reject-track-modal.component.html',
  styleUrl: './reject-track-modal.component.scss',
})
export class RejectTrackModalComponent {
  private readonly dialogRef: DialogRef<IRejectionDecision, RejectTrackModalComponent> =
    inject<DialogRef<IRejectionDecision, RejectTrackModalComponent>>(DialogRef);

  private readonly translationService: TranslationService = inject(TranslationService);

  protected readonly data: IRejectTrackDialogData = inject<IRejectTrackDialogData>(DIALOG_DATA);

  private readonly model: WritableSignal<IRejectTrackForm> = signal<IRejectTrackForm>({
    reason: Constants.EMPTY_STRING,
    comment: this.data.comment,
  });

  protected readonly rejectForm: FieldTree<IRejectTrackForm> = form<IRejectTrackForm>(
    this.model,
    rejectTrackFormSchema,
    { submission: { action: () => this.confirm() } },
  );

  protected readonly reasonOptions: Signal<readonly ISelectOption<string>[]> = computed<
    readonly ISelectOption<string>[]
  >(() => this.translationService.translateOptions(REJECTION_REASON_OPTIONS));

  protected readonly isConfirmDisabled: Signal<boolean> = computed<boolean>(() =>
    this.rejectForm().invalid(),
  );

  protected readonly commentLimit: number = MODERATION_COMMENT_MAX_LENGTH;

  protected readonly commentRows: number = REJECTION_COMMENT_ROWS;

  public onCancel(): void {
    this.dialogRef.close();
  }

  private confirm(): Promise<undefined> {
    const { reason, comment }: IRejectTrackForm = this.model();

    this.dialogRef.close({ reason: reason as RejectionReasonEnum, comment: comment.trim() });

    return Promise.resolve(undefined);
  }
}
