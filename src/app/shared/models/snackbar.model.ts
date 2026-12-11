import type { SnackbarType } from '../../core/types/snackbar-type.type';
import type { TranslationKey, TranslationParams } from '../../core/types/translation.type';
import type { IconName } from '../../core/types/icon-name.type';

export interface ISnackbarOptions {
  type?: SnackbarType;
  icon?: IconName | null;
  duration?: number;
  params?: TranslationParams;
}

export interface ISnackbarMessage {
  id: number;
  content: TranslationKey;
  params: TranslationParams | null;
  type: SnackbarType;
  icon: IconName | null;
}
