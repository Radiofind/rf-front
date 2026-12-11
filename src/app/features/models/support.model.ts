import type { FaqCategoryEnum } from '../../core/enums/faq-category.enum';
import type { TranslationKey } from '../../core/types/translation.type';
import type { IconName } from '../../core/types/icon-name.type';

export interface IFaqItem {
  id: string;
  category: FaqCategoryEnum;
  question: TranslationKey;
  answer: TranslationKey;
}

export interface ISupportTopic {
  id: string;
  label: TranslationKey;
  icon: IconName;
  category: FaqCategoryEnum | null;
}

export interface IFaqCategoryTab {
  category: FaqCategoryEnum | null;
  label: TranslationKey;
}

export interface ISupportMessageDialogData {
  email: string;
  draft: ISupportMessageForm | null;
}

export interface ISupportMessageForm {
  subject: string;
  message: string;
}
