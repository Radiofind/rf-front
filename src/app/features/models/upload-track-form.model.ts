import type { TranslationKey } from '../../core/types/translation.type';
import type { IconName } from '../../core/types/icon-name.type';

export interface IUploadTrackForm {
  title: string;
  genres: string[];
  description: string;
  audio: File | null;
  cover: File | null;
}

export interface IUploadTip {
  icon: IconName;
  title: TranslationKey;
  description: TranslationKey;
}
