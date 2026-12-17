import { Component, computed, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { ProfileHeroComponent } from '../../../../features/components/profile/profile-hero/profile-hero.component';
import { ProfileStatsComponent } from '../../../../features/components/profile/profile-stats/profile-stats.component';
import { ProfileDetailsComponent } from '../../../../features/components/profile/profile-details/profile-details.component';
import { ProfileStatisticsComponent } from '../../../../features/components/profile/profile-statistics/profile-statistics.component';
import { LatestActivityComponent } from '../../../../features/components/profile/latest-activity/latest-activity.component';
import { AvatarModalComponent } from '../../../../features/dialogs/avatar-modal/avatar-modal.component';
import { ModalService } from '../../../../shared/services/modal-service/modal.service';
import { Constants } from '../../../../core/constants/constants';
import { Links } from '../../../../core/constants/links';
import { ArtistTypeRequestEnum } from '../../../../core/enums/artist-type.enum';
import { DateFormatEnum } from '../../../../core/enums/date-format.enum';
import { ModalSizeEnum } from '../../../../core/enums/modal-size.enum';
import { formatStringDate } from '../../../../shared/helpers/date/date.helpers';
import { TranslationService } from '../../../../shared/services/translation-service/translation.service';
import { GenreLabelService } from '../../../../features/services/genre-label-service/genre-label.service';
import { ProfilePageActions } from '../../../../store/ui/profile-page.actions';
import { profileFeature } from '../../../../store/profile/profile.feature';
import { avatarFeature } from '../../../../store/avatar/avatar.feature';
import { profileStatisticsFeature } from '../../../../store/profile-statistics/profile-statistics.feature';

import type { OnInit, Signal } from '@angular/core';
import type { ISocialLinksData, IUserProfileData } from '../../../../core/models/user.model';
import type { IActivity } from '../../../../core/models/activity.model';
import type { AccountType } from '../../../../core/types/account-type.type';
import type { ArtistTypeRequest } from '../../../../core/types/artist-type-request.type';
import type { StatisticsPeriodEnum } from '../../../../core/enums/statistics-period.enum';
import type { IStatisticsKpi } from '../../../../features/models/statistics-view.model';
import type {
  IAvatarModalData,
  IAvatarModalResult,
} from '../../../../features/models/avatar-modal.model';

@Component({
  selector: 'app-profile-page',
  templateUrl: './profile-page.component.html',
  styleUrl: './profile-page.component.scss',
  imports: [
    ProfileHeroComponent,
    ProfileStatsComponent,
    ProfileDetailsComponent,
    ProfileStatisticsComponent,
    LatestActivityComponent,
  ],
})
export class ProfilePageComponent implements OnInit {
  private readonly store: Store = inject(Store);

  private readonly modalService: ModalService = inject(ModalService);

  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  private readonly router: Router = inject(Router);

  private readonly translationService: TranslationService = inject(TranslationService);

  private readonly genreLabels: GenreLabelService = inject(GenreLabelService);

  private readonly profile: Signal<IUserProfileData | null> = this.store.selectSignal(
    profileFeature.selectProfile,
  );

  protected readonly activities: Signal<readonly IActivity[] | null> = this.store.selectSignal(
    profileFeature.selectActivities,
  );

  protected readonly avatarUrl: Signal<string | null> = this.store.selectSignal(
    avatarFeature.selectUrl,
  );

  protected readonly statisticsPeriod: Signal<StatisticsPeriodEnum> = this.store.selectSignal(
    profileStatisticsFeature.selectPeriod,
  );

  protected readonly statisticsKpis: Signal<IStatisticsKpi[]> = this.store.selectSignal(
    profileStatisticsFeature.selectKpis,
  );

  protected readonly isStatisticsLoading: Signal<boolean> = this.store.selectSignal(
    profileStatisticsFeature.selectIsLoading,
  );

  protected readonly hasStatisticsLoadFailed: Signal<boolean> = this.store.selectSignal(
    profileStatisticsFeature.selectHasLoadFailed,
  );

  protected readonly fullName: Signal<string> = computed<string>(() => {
    const profile: IUserProfileData | null = this.profile();
    return profile ? profile.name + Constants.EMPTY_SPACE_STRING + profile.surname : Constants.DASH;
  });

  protected readonly mainGenres: Signal<string | null> = computed<string | null>(() =>
    this.genreLabels.join(this.profile()?.mainGenres),
  );

  protected readonly accountType: Signal<AccountType | null> = computed<AccountType | null>(
    () => this.profile()?.accountType ?? null,
  );

  protected readonly socialLinks: Signal<ISocialLinksData | null> =
    computed<ISocialLinksData | null>(() => this.profile()?.socialLinks ?? null);

  protected readonly additionalGenres: Signal<string[]> = computed<string[]>(
    () => this.profile()?.additionalGenres ?? [],
  );

  protected readonly artistType: Signal<ArtistTypeRequest> = computed<ArtistTypeRequest>(
    () => this.profile()?.artistType ?? ArtistTypeRequestEnum.ARTIST,
  );

  protected readonly shortDescription: Signal<string> = computed<string>(
    () => this.profile()?.shortDescription ?? Constants.DASH,
  );

  protected readonly description: Signal<string> = computed<string>(
    () => this.profile()?.description ?? Constants.DASH,
  );

  protected readonly artistName: Signal<string> = computed<string>(
    () => this.profile()?.artistName ?? Constants.DASH,
  );

  protected readonly birthdayDate: Signal<string> = computed<string>(() =>
    this.formatProfileDate(this.profile()?.dateOfBirth, DateFormatEnum.FULL_DATE),
  );

  protected readonly uploadsCount: Signal<string> = computed<string>(() => {
    const profile: IUserProfileData | null = this.profile();
    return profile ? String(profile.uploadsCount) : Constants.DASH;
  });

  protected readonly followersCount: Signal<string> = computed<string>(() => {
    const profile: IUserProfileData | null = this.profile();
    return profile ? String(profile.followersCount) : Constants.DASH;
  });

  protected readonly likesCount: Signal<string> = computed<string>(() => {
    const profile: IUserProfileData | null = this.profile();
    return profile ? String(profile.likesCount) : Constants.DASH;
  });

  protected readonly registeredAt: Signal<string> = computed<string>(() =>
    this.formatProfileDate(this.profile()?.registeredAt, DateFormatEnum.MONTH_YEAR),
  );

  public ngOnInit(): void {
    this.store.dispatch(ProfilePageActions.opened());
  }

  public onAvatarEdit(): void {
    this.modalService
      .open<IAvatarModalResult, IAvatarModalData, AvatarModalComponent>(AvatarModalComponent, {
        title: Constants.PROFILE_PHOTO,
        subtitle: Constants.AVATAR_SUBTITLE,
        icon: Constants.CAMERA_ICON,
        size: ModalSizeEnum.SMALL,
        data: { avatarUrl: this.avatarUrl() },
      })
      .closed.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result: IAvatarModalResult | undefined) => {
        if (result) {
          this.store.dispatch(ProfilePageActions.avatarChanged({ avatar: result.avatar }));
        }
      });
  }

  public onProfileEdit(): void {
    void this.router.navigate([Links.EDIT_PROFILE_URL]);
  }

  public onStatisticsOpen(): void {
    this.store.dispatch(ProfilePageActions.statisticsOpened());
  }

  public onStatisticsPeriodSelect(period: StatisticsPeriodEnum): void {
    this.store.dispatch(ProfilePageActions.statisticsPeriodSelected({ period: period }));
  }

  public onStatisticsRetry(): void {
    this.store.dispatch(ProfilePageActions.statisticsRetryClicked());
  }

  private formatProfileDate(date: string | undefined, format: DateFormatEnum): string {
    return date ? formatStringDate(date, format, this.translationService.locale()) : Constants.DASH;
  }
}
