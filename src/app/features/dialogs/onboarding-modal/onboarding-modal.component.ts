import { Component, computed, inject, signal } from '@angular/core';
import { DialogRef } from '@angular/cdk/dialog';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { form, FormField } from '@angular/forms/signals';
import { Store } from '@ngrx/store';
import { firstValueFrom } from 'rxjs';
import { Constants } from '../../../core/constants/constants';
import { AccountTypeEnum } from '../../../core/enums/account-type.enum';
import { homeUrlOf } from '../../../core/guards/role/role-home';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { InputFieldComponent } from '../../../shared/components/input-field/input-field.component';
import { RadioFieldComponent } from '../../../shared/components/radio-field/radio-field.component';
import { SvgIconComponent } from '../../../shared/components/svg-icon/svg-icon.component';
import { TranslatePipe } from '../../../shared/pipes/translate/translate.pipe';
import { TranslationService } from '../../../shared/services/translation-service/translation.service';
import { authFeature } from '../../../store/auth/auth.feature';
import { OnboardingModalActions } from '../../../store/ui/onboarding-modal.actions';
import { ARTIST_TYPE_OPTIONS, ARTIST_TYPE_TEXTS } from '../../constants/artist-type.constant';
import { DEFAULT_ARTIST_TYPE } from '../../constants/auth-content.constant';
import {
  ACCOUNT_TYPE_OPTIONS,
  ONBOARDING_COMPLETED_DESCRIPTIONS,
  ONBOARDING_GENRE_OPTIONS,
  ONBOARDING_STEPS,
} from '../../constants/onboarding.constant';
import { OnboardingStepEnum } from '../../enums/onboarding-step.enum';
import { artistInformationSchema } from '../../schemas/artist-information/artist-information.schema';
import { UserService } from '../../services/user-service/user.service';

import type { Signal, WritableSignal } from '@angular/core';
import type { FieldTree } from '@angular/forms/signals';
import type { GenreGroupEnum } from '../../../core/enums/genre-group.enum';
import type { IOnboardingData } from '../../../core/models/onboarding.model';
import type { AccountType } from '../../../core/types/account-type.type';
import type { ArtistType } from '../../../core/types/artist-type.type';
import type { ArtistTypeRequest } from '../../../core/types/artist-type-request.type';
import type { TranslationKey } from '../../../core/types/translation.type';
import type { ISelectOption } from '../../../shared/models/select-option.model';
import type { IArtistTypeTexts } from '../../models/artist-type-texts.model';
import type {
  IAccountTypeOption,
  IArtistInformationForm,
  IOnboardingGenreOption,
} from '../../models/onboarding.model';

@Component({
  selector: 'app-onboarding-modal',
  imports: [
    FormField,
    ButtonComponent,
    InputFieldComponent,
    RadioFieldComponent,
    SvgIconComponent,
    TranslatePipe,
  ],
  templateUrl: './onboarding-modal.component.html',
  styleUrl: './onboarding-modal.component.scss',
})
export class OnboardingModalComponent {
  private readonly dialogRef: DialogRef<void, OnboardingModalComponent> =
    inject<DialogRef<void, OnboardingModalComponent>>(DialogRef);

  private readonly userService: UserService = inject(UserService);

  private readonly store: Store = inject(Store);

  private readonly router: Router = inject(Router);

  private readonly translationService: TranslationService = inject(TranslationService);

  protected readonly STEP: typeof OnboardingStepEnum = OnboardingStepEnum;

  public readonly accountTypeOptions: readonly IAccountTypeOption[] = ACCOUNT_TYPE_OPTIONS;

  public readonly genreOptions: readonly IOnboardingGenreOption[] = ONBOARDING_GENRE_OPTIONS;

  public readonly artistTypeTexts: Readonly<Record<ArtistType, IArtistTypeTexts>> =
    ARTIST_TYPE_TEXTS;

  public readonly artistTypeOptions: Signal<readonly ISelectOption<ArtistType>[]> = computed(() =>
    this.translationService.translateOptions(ARTIST_TYPE_OPTIONS),
  );

  public readonly step: WritableSignal<OnboardingStepEnum> = signal<OnboardingStepEnum>(
    OnboardingStepEnum.ACCOUNT_TYPE,
  );

  public readonly accountType: WritableSignal<AccountType> = signal<AccountType>(
    AccountTypeEnum.LISTENER,
  );

  public readonly favouriteGenres: WritableSignal<readonly GenreGroupEnum[]> = signal<
    readonly GenreGroupEnum[]
  >([]);

  public readonly isSubmitting: WritableSignal<boolean> = signal<boolean>(false);

  public readonly saveError: WritableSignal<TranslationKey | null> = signal<TranslationKey | null>(
    null,
  );

  private readonly artistModel: WritableSignal<IArtistInformationForm> =
    signal<IArtistInformationForm>({
      typeOfArtist: DEFAULT_ARTIST_TYPE,
      artistOrBandName: Constants.EMPTY_STRING,
      description: Constants.EMPTY_STRING,
    });

  public readonly artistForm: FieldTree<IArtistInformationForm> = form<IArtistInformationForm>(
    this.artistModel,
    artistInformationSchema,
  );

  public readonly steps: Signal<readonly OnboardingStepEnum[]> = computed(
    () => ONBOARDING_STEPS[this.accountType()],
  );

  public readonly stepNumber: Signal<number> = computed(
    () => this.steps().indexOf(this.step()) + Constants.ONE,
  );

  public readonly maxGenres: number = Constants.MAX_MAIN_GENRES;

  public readonly isGenreLimitReached: Signal<boolean> = computed(
    () => this.favouriteGenres().length >= this.maxGenres,
  );

  public readonly selectedGenres: Signal<ReadonlySet<GenreGroupEnum>> = computed(
    () => new Set<GenreGroupEnum>(this.favouriteGenres()),
  );

  public readonly completedDescription: Signal<TranslationKey> = computed(
    () => ONBOARDING_COMPLETED_DESCRIPTIONS[this.accountType()],
  );

  public readonly canContinue: Signal<boolean> = computed(() => {
    if (this.isSubmitting()) {
      return false;
    }

    switch (this.step()) {
      case OnboardingStepEnum.GENRES:
        return this.favouriteGenres().length > Constants.ZERO;
      case OnboardingStepEnum.ARTIST_INFORMATION:
        return this.artistForm().valid();
      default:
        return true;
    }
  });

  public onAccountTypeChange(accountType: AccountType): void {
    this.accountType.set(accountType);
  }

  public onGenreToggle(genre: GenreGroupEnum): void {
    this.favouriteGenres.update((genres: readonly GenreGroupEnum[]) => {
      if (genres.includes(genre)) {
        return genres.filter((selected: GenreGroupEnum) => selected !== genre);
      }

      return genres.length < this.maxGenres ? [...genres, genre] : genres;
    });
  }

  public onBack(): void {
    this.saveError.set(null);
    this.step.set(
      this.steps()[this.stepNumber() - Constants.TWO] ?? OnboardingStepEnum.ACCOUNT_TYPE,
    );
  }

  public async onContinue(): Promise<void> {
    if (!this.canContinue()) {
      return;
    }

    const nextStep: OnboardingStepEnum | undefined = this.steps()[this.stepNumber()];

    if (nextStep) {
      this.step.set(nextStep);
      return;
    }

    await this.save();
  }

  public async onStartDiscovering(): Promise<void> {
    this.dialogRef.close();
    await this.router.navigate([homeUrlOf(this.store.selectSignal(authFeature.selectRole)())]);
  }

  private async save(): Promise<void> {
    this.isSubmitting.set(true);
    this.saveError.set(null);

    try {
      await firstValueFrom(this.userService.completeOnboarding(this.toOnboardingData()), {
        defaultValue: undefined,
      });
      this.complete();
    } catch (error: unknown) {
      if (error instanceof HttpErrorResponse && error.status === Constants.HTTP_CONFLICT_STATUS) {
        this.complete();
      } else {
        this.saveError.set('onboarding.saveFailed');
      }
    } finally {
      this.isSubmitting.set(false);
    }
  }

  private complete(): void {
    this.store.dispatch(OnboardingModalActions.completed({ accountType: this.accountType() }));
    this.step.set(OnboardingStepEnum.COMPLETED);
  }

  private toOnboardingData(): IOnboardingData {
    const artist: IArtistInformationForm = this.artistModel();

    return {
      accountType: this.accountType(),
      mainGenres: [...this.favouriteGenres()],
      artistInformation:
        this.accountType() === AccountTypeEnum.MUSICIAN
          ? {
              typeOfArtist: artist.typeOfArtist.toUpperCase() as ArtistTypeRequest,
              artistName: artist.artistOrBandName.trim() || null,
              description: artist.description.trim() || null,
            }
          : null,
    };
  }
}
