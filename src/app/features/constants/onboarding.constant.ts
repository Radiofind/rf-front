import { AccountTypeEnum } from '../../core/enums/account-type.enum';
import { GenreGroupEnum } from '../../core/enums/genre-group.enum';
import { ModalSizeEnum } from '../../core/enums/modal-size.enum';
import { OnboardingStepEnum } from '../enums/onboarding-step.enum';

import type { IModalOptions } from '../../shared/models/modal.model';
import type { AccountType } from '../../core/types/account-type.type';
import type { TranslationKey } from '../../core/types/translation.type';
import type { IAccountTypeOption, IOnboardingGenreOption } from '../models/onboarding.model';

export const ONBOARDING_MODAL_OPTIONS: IModalOptions = {
  size: ModalSizeEnum.LARGE,
  hasHeader: false,
  hasCloseButton: false,
  disableClose: true,
  ariaLabel: 'onboarding.ariaLabel',
};

export const ONBOARDING_STEPS: Readonly<Record<AccountType, readonly OnboardingStepEnum[]>> = {
  [AccountTypeEnum.LISTENER]: [OnboardingStepEnum.ACCOUNT_TYPE, OnboardingStepEnum.GENRES],
  [AccountTypeEnum.MUSICIAN]: [
    OnboardingStepEnum.ACCOUNT_TYPE,
    OnboardingStepEnum.GENRES,
    OnboardingStepEnum.ARTIST_INFORMATION,
  ],
};

export const LISTENER_ROLE_LABEL: TranslationKey = 'onboarding.accountType.listener';

export const ACCOUNT_TYPE_OPTIONS: readonly IAccountTypeOption[] = [
  {
    value: AccountTypeEnum.LISTENER,
    label: LISTENER_ROLE_LABEL,
    description: 'onboarding.accountType.listenerDescription',
    icon: 'bx-headphone',
  },
  {
    value: AccountTypeEnum.MUSICIAN,
    label: 'onboarding.accountType.musician',
    description: 'onboarding.accountType.musicianDescription',
    icon: 'bx-waveform',
  },
];

export const ONBOARDING_COMPLETED_DESCRIPTIONS: Readonly<Record<AccountType, TranslationKey>> = {
  [AccountTypeEnum.LISTENER]: 'onboarding.completed.listenerDescription',
  [AccountTypeEnum.MUSICIAN]: 'onboarding.completed.musicianDescription',
};

export const ONBOARDING_GENRE_OPTIONS: readonly IOnboardingGenreOption[] = [
  { value: GenreGroupEnum.ROCK, label: 'genreGroups.rock', icon: 'bx-volume-full' },
  { value: GenreGroupEnum.METAL, label: 'genreGroups.metal', icon: 'bx-pulse' },
  { value: GenreGroupEnum.PUNK, label: 'genreGroups.punk', icon: 'bx-flag' },
  { value: GenreGroupEnum.ELECTRONIC, label: 'genreGroups.electronic', icon: 'bx-equalizer' },
  { value: GenreGroupEnum.POP, label: 'genreGroups.pop', icon: 'bx-music' },
  {
    value: GenreGroupEnum.HIP_HOP_AND_RAP,
    label: 'genreGroups.hipHopAndRap',
    icon: 'bx-headphone-mic',
  },
  { value: GenreGroupEnum.RNB_AND_SOUL, label: 'genreGroups.rnbAndSoul', icon: 'bx-heart' },
  { value: GenreGroupEnum.FUNK_AND_DISCO, label: 'genreGroups.funkAndDisco', icon: 'bx-disc' },
  { value: GenreGroupEnum.BLUES, label: 'genreGroups.blues', icon: 'bx-heart-break' },
  { value: GenreGroupEnum.JAZZ, label: 'genreGroups.jazz', icon: 'bx-music-library' },
  {
    value: GenreGroupEnum.GOSPEL_AND_WORSHIP,
    label: 'genreGroups.gospelAndWorship',
    icon: 'bx-broadcast',
  },
  {
    value: GenreGroupEnum.CLASSICAL_AND_ART_MUSIC,
    label: 'genreGroups.classicalAndArtMusic',
    icon: 'bx-palette',
  },
  {
    value: GenreGroupEnum.FOLK_AND_SINGER_SONGWRITER,
    label: 'genreGroups.folkAndSingerSongwriter',
    icon: 'bx-pencil',
  },
  {
    value: GenreGroupEnum.COUNTRY_AND_AMERICANA,
    label: 'genreGroups.countryAndAmericana',
    icon: 'bx-home',
  },
  {
    value: GenreGroupEnum.REGGAE_SKA_AND_DUB,
    label: 'genreGroups.reggaeSkaAndDub',
    icon: 'bx-repeat',
  },
  {
    value: GenreGroupEnum.LATIN_AND_IBERO_AMERICAN,
    label: 'genreGroups.latinAndIberoAmerican',
    icon: 'bx-party',
  },
  {
    value: GenreGroupEnum.WORLD_AND_REGIONAL,
    label: 'genreGroups.worldAndRegional',
    icon: 'bx-globe',
  },
  {
    value: GenreGroupEnum.AMBIENT_EXPERIMENTAL_AND_NOISE,
    label: 'genreGroups.ambientExperimentalAndNoise',
    icon: 'bx-waveform',
  },
  {
    value: GenreGroupEnum.NEW_AGE_AND_MEDITATION,
    label: 'genreGroups.newAgeAndMeditation',
    icon: 'bx-cloud',
  },
  {
    value: GenreGroupEnum.SOUNDTRACKS_AND_SCORE,
    label: 'genreGroups.soundtracksAndScore',
    icon: 'bx-camera',
  },
  {
    value: GenreGroupEnum.EASY_LISTENING_AND_LOUNGE,
    label: 'genreGroups.easyListeningAndLounge',
    icon: 'bx-headphone',
  },
  {
    value: GenreGroupEnum.SPOKEN_WORD_COMEDY_AND_NOVELTY,
    label: 'genreGroups.spokenWordComedyAndNovelty',
    icon: 'bx-book-open',
  },
  {
    value: GenreGroupEnum.CHILDRENS_MUSIC,
    label: 'genreGroups.childrensMusic',
    icon: 'bx-play-circle',
  },
];
