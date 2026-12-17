import { maxLength, pattern, schema } from '@angular/forms/signals';
import { Constants } from '../../../core/constants/constants';
import { AuthValidationMessages } from '../../constants/auth-error-messages.constant';

import type { Schema } from '@angular/forms/signals';
import type { IArtistInformationForm } from '../../models/onboarding.model';

export const artistInformationSchema: Schema<IArtistInformationForm> =
  schema<IArtistInformationForm>((form) => {
    maxLength(form.artistOrBandName, Constants.MAX_LENGTH_FORM_ARTIST_OR_BAND_NAME, {
      message: AuthValidationMessages.MAX_LENGTH,
    });
    pattern(form.artistOrBandName, Constants.EN_PLUS_SPACES_AND_SYMBOLS, {
      message: AuthValidationMessages.PATTERN_WITH_SPACES_AND_SYMBOLS,
      when: ({ value }) => !!value(),
    });
    maxLength(form.description, Constants.MAX_LENGTH_FORM_DESCRIPTION, {
      message: AuthValidationMessages.MAX_LENGTH_DESCRIPTION,
    });
    pattern(form.description, Constants.EN_PLUS_SPACES_AND_SYMBOLS, {
      message: AuthValidationMessages.PATTERN_WITH_SPACES_AND_SYMBOLS,
      when: ({ value }) => !!value(),
    });
  });
