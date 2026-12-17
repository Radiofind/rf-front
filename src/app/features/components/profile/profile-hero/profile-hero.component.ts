import { Component, computed, input, output } from '@angular/core';
import { Constants } from '../../../../core/constants/constants';
import { ArtistTypeRequestEnum } from '../../../../core/enums/artist-type.enum';
import { AccountTypeEnum } from '../../../../core/enums/account-type.enum';
import { LISTENER_ROLE_LABEL } from '../../../constants/onboarding.constant';
import { ARTIST_TYPE_LABELS, ARTIST_TYPE_TEXTS } from '../../../constants/artist-type.constant';
import { TranslatePipe } from '../../../../shared/pipes/translate/translate.pipe';
import { SOCIAL_LINKS } from '../../../constants/edit-profile.constant';
import { SvgIconComponent } from '../../../../shared/components/svg-icon/svg-icon.component';

import type { InputSignal, OutputEmitterRef, Signal } from '@angular/core';
import type { ArtistTypeRequest } from '../../../../core/types/artist-type-request.type';
import type { AccountType } from '../../../../core/types/account-type.type';
import type { ISocialLinksData } from '../../../../core/models/user.model';
import type { TranslationKey } from '../../../../core/types/translation.type';
import type { ISocialLinkConfig, ISocialLinkItem } from '../../../models/edit-profile-form.model';

@Component({
  selector: 'app-profile-hero',
  templateUrl: './profile-hero.component.html',
  styleUrl: './profile-hero.component.scss',
  imports: [SvgIconComponent, TranslatePipe],
})
export class ProfileHeroComponent {
  public readonly userFullName: InputSignal<string> = input<string>(Constants.DASH);

  public readonly artistType: InputSignal<ArtistTypeRequest | null> =
    input<ArtistTypeRequest | null>(ArtistTypeRequestEnum.ARTIST);

  public readonly bio: InputSignal<string> = input<string>(Constants.DASH);

  public readonly avatarUrl: InputSignal<string | null> = input<string | null>(null);

  public readonly accountType: InputSignal<AccountType | null> = input<AccountType | null>(null);

  public readonly mainGenres: InputSignal<string | null> = input<string | null>(null);

  public readonly socialLinks: InputSignal<ISocialLinksData | null> =
    input<ISocialLinksData | null>(null);

  public readonly editable: InputSignal<boolean> = input<boolean>(false);

  public readonly verified: InputSignal<boolean> = input<boolean>(false);

  public readonly avatarEdit: OutputEmitterRef<void> = output();

  public readonly profileEdit: OutputEmitterRef<void> = output();

  private readonly isListener: Signal<boolean> = computed<boolean>(
    () => this.accountType() === AccountTypeEnum.LISTENER,
  );

  protected readonly roleLabel: Signal<TranslationKey | null> = computed<TranslationKey | null>(
    () => {
      if (this.isListener()) {
        return LISTENER_ROLE_LABEL;
      }

      const artistType: ArtistTypeRequest | null = this.artistType();
      return artistType ? ARTIST_TYPE_TEXTS[ARTIST_TYPE_LABELS[artistType]].role : null;
    },
  );

  protected readonly visibleSocialLinks: Signal<readonly ISocialLinkItem[]> = computed<
    readonly ISocialLinkItem[]
  >(() => {
    const socialLinks: ISocialLinksData | null = this.socialLinks();

    if (!socialLinks) {
      return [];
    }

    return SOCIAL_LINKS.flatMap((link: ISocialLinkConfig) => {
      const url: string | undefined = socialLinks[link.key]?.trim();
      return url ? [{ key: link.key, label: link.label, icon: link.icon, url: url }] : [];
    });
  });

  public onAvatarEdit(): void {
    this.avatarEdit.emit();
  }

  public onProfileEdit(): void {
    this.profileEdit.emit();
  }
}
