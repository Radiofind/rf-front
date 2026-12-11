import type { TranslationKey } from '../../core/types/translation.type';
import type { IconName } from '../../core/types/icon-name.type';

export interface IErrorContent {
  code: string;
  title: TranslationKey;
  titleColor: TranslationKey;
  description: TranslationKey;
  icon: IconName;
}
