import { maxLength, required, schema } from '@angular/forms/signals';
import { AuthValidationMessages } from '../../constants/auth-error-messages.constant';
import { MODERATION_COMMENT_MAX_LENGTH } from '../../constants/moderation.constant';
import { SCHEDULE_CHANGE_COMMENT_MAX_LENGTH_MESSAGE } from '../../constants/my-uploads.constant';

import type { Schema } from '@angular/forms/signals';
import type { IRejectTrackForm } from '../../models/moderation-view.model';

export const rejectTrackFormSchema: Schema<IRejectTrackForm> = schema<IRejectTrackForm>((form) => {
  required(form.reason, { message: AuthValidationMessages.REQUIRED });
  required(form.comment, { message: AuthValidationMessages.REQUIRED });
  maxLength(form.comment, MODERATION_COMMENT_MAX_LENGTH, {
    message: SCHEDULE_CHANGE_COMMENT_MAX_LENGTH_MESSAGE,
  });
});
