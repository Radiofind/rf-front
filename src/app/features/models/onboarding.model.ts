import type { AccountType } from '../../core/types/account-type.type';
import type { ArtistType } from '../../core/types/artist-type.type';
import type { IconName } from '../../core/types/icon-name.type';
import type { TranslationKey } from '../../core/types/translation.type';
import type { GenreGroupEnum } from '../../core/enums/genre-group.enum';

export interface IAccountTypeOption {
  value: AccountType;
  label: TranslationKey;
  description: TranslationKey;
  icon: IconName;
}

export interface IOnboardingGenreOption {
  value: GenreGroupEnum;
  label: TranslationKey;
  icon: IconName;
}

export interface IArtistInformationForm {
  typeOfArtist: ArtistType;
  artistOrBandName: string;
  description: string;
}
