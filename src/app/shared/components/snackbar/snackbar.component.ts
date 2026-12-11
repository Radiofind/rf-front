import { Component, computed, input } from '@angular/core';
import { Constants } from '../../../core/constants/constants';
import { SnackbarTypeEnum } from '../../../core/enums/snackbar-type.enum';
import { SvgIconComponent } from '../svg-icon/svg-icon.component';

import type { InputSignal, Signal } from '@angular/core';
import type { SnackbarType } from '../../../core/types/snackbar-type.type';
import type { IconName } from '../../../core/types/icon-name.type';

@Component({
  selector: 'app-snackbar',
  imports: [SvgIconComponent],
  templateUrl: './snackbar.component.html',
  styleUrl: './snackbar.component.scss',
})
export class SnackbarComponent {
  public readonly snackbarContent: InputSignal<string | null> = input<string | null>(null);

  public readonly snackbarType: InputSignal<SnackbarType> = input<SnackbarType>(
    SnackbarTypeEnum.SUCCESS,
  );

  public readonly snackbarIcon: InputSignal<IconName | null> = input<IconName | null>(null);

  private readonly typeIcons: Readonly<Record<SnackbarType, IconName>> = {
    [SnackbarTypeEnum.SUCCESS]: Constants.SNACKBAR_SUCCESS_ICON,
    [SnackbarTypeEnum.ERROR]: Constants.SNACKBAR_ERROR_ICON,
    [SnackbarTypeEnum.WARNING]: Constants.SNACKBAR_WARNING_ICON,
    [SnackbarTypeEnum.INFO]: Constants.SNACKBAR_INFO_ICON,
  };

  public readonly icon: Signal<IconName> = computed(
    () => this.snackbarIcon() ?? this.typeIcons[this.snackbarType()],
  );
}
