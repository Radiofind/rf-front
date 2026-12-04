import { Component, computed, inject, input, model, output } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonComponent } from '../button/button.component';
import { EmptyStateComponent } from '../empty-state/empty-state.component';
import { LogoComponent } from '../logo/logo.component';
import { PopoverComponent } from '../popover/popover.component';
import { PopoverContentDirective } from '../../directives/popover-content/popover-content.directive';
import { Constants } from '../../../core/constants/constants';
import { PopoverPositionEnum } from '../../../core/enums/popover-position.enum';
import { ProfileMenuItemEnum } from '../../../core/enums/profile-menu-item.enum';
import {
  ARTIST_ONLY_PROFILE_MENU_ITEMS,
  PROFILE_MENU_ITEMS,
} from '../../constants/profile-menu.constant';
import { Store } from '@ngrx/store';
import { Links } from '../../../core/constants/links';
import { TranslatePipe } from '../../pipes/translate/translate.pipe';
import { NotificationListComponent } from '../notification-list/notification-list.component';
import { HeaderActions } from '../../../store/ui/header.actions';

import type { InputSignal, ModelSignal, OutputEmitterRef, Signal } from '@angular/core';
import type { IProfileMenuItem } from '../../models/profile-menu-item.model';
import type { PopoverPosition } from '../../../core/types/popover-position.type';
import type { ProfileMenuItemType } from '../../../core/types/profile-menu-item.type';
import type { INotification } from '../../../core/models/notification.model';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  imports: [
    ButtonComponent,
    PopoverComponent,
    PopoverContentDirective,
    EmptyStateComponent,
    LogoComponent,
    TranslatePipe,
    NotificationListComponent,
  ],
})
export class HeaderComponent {
  private readonly store: Store = inject(Store);

  private readonly router: Router = inject(Router);

  public readonly isMainApplication: InputSignal<boolean> = input<boolean>(false);

  public readonly searchValue: ModelSignal<string> = model<string>(Constants.EMPTY_STRING);

  public readonly hasUnreadMessages: InputSignal<boolean> = input<boolean>(false);

  public readonly hasUnreadNotifications: InputSignal<boolean> = input<boolean>(false);

  public readonly notifications: InputSignal<readonly INotification[]> = input<
    readonly INotification[]
  >([]);

  public readonly isUserOnline: InputSignal<boolean> = input<boolean>(false);

  public readonly isModerator: InputSignal<boolean> = input<boolean>(false);

  public readonly userAvatarUrl: InputSignal<string | null> = input<string | null>(null);

  public readonly upgradeAction: OutputEmitterRef<void> = output();

  public readonly messagesAction: OutputEmitterRef<void> = output();

  public readonly notificationsAction: OutputEmitterRef<void> = output();

  public readonly profileAction: OutputEmitterRef<void> = output();

  public readonly openAccountAction: OutputEmitterRef<void> = output();

  public readonly profileMenuPosition: PopoverPosition = PopoverPositionEnum.BOTTOM_START;

  public readonly profileMenuItems: Signal<readonly IProfileMenuItem[]> = computed<
    readonly IProfileMenuItem[]
  >(() =>
    this.isModerator()
      ? PROFILE_MENU_ITEMS.filter(
          (item: IProfileMenuItem) => !ARTIST_ONLY_PROFILE_MENU_ITEMS.has(item.id),
        )
      : PROFILE_MENU_ITEMS,
  );

  private readonly profileMenuActions: Readonly<Record<ProfileMenuItemType, () => void>> = {
    [ProfileMenuItemEnum.ACCOUNT]: (): void => {
      this.onOpenAccount();
    },
    [ProfileMenuItemEnum.PROFILE]: (): void => {
      this.onOpenProfile();
    },
    [ProfileMenuItemEnum.UPGRADE]: (): void => {
      this.onUpgrade();
    },
    [ProfileMenuItemEnum.SETTINGS]: (): void => {
      this.onOpenSettings();
    },
    [ProfileMenuItemEnum.LOG_OUT]: (): void => {
      this.onLogOut();
    },
  };

  public onSearchInput(event: Event): void {
    const input: HTMLInputElement = event.target as HTMLInputElement;
    this.searchValue.set(input.value);
  }

  public onClearSearch(): void {
    this.searchValue.set(Constants.EMPTY_STRING);
  }

  public onUpgrade(): void {
    this.upgradeAction.emit();
  }

  public onMessages(): void {
    this.messagesAction.emit();
  }

  public onNotifications(): void {
    this.notificationsAction.emit();
  }

  public onProfile(): void {
    this.profileAction.emit();
  }

  public onProfileMenuItemSelect(itemId: ProfileMenuItemType): void {
    this.profileMenuActions[itemId]();
  }

  public onOpenAccount(): void {
    this.openAccountAction.emit();
  }

  public onOpenProfile(): void {
    void this.router.navigate([Links.PROFILE_URL]);
  }

  public onOpenSettings(): void {
    void this.router.navigate([Links.GENERAL_SETTINGS_URL]);
  }

  public onLogOut(): void {
    this.store.dispatch(HeaderActions.logOutClicked());
  }
}
