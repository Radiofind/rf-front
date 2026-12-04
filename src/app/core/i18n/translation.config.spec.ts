import { describe, expect, it } from 'vitest';
import { TRANSLATION_LOADERS } from './translation.config';
import { EN_TRANSLATIONS } from './translations/en.translations';
import { LanguageEnum } from '../enums/language.enum';

describe('TRANSLATION_LOADERS', () => {
  it('serves the English dictionary without a separate download', async () => {
    await expect(TRANSLATION_LOADERS[LanguageEnum.EN]()).resolves.toBe(EN_TRANSLATIONS);
  });
});
