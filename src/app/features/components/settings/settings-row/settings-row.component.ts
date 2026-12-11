import { Component, input } from '@angular/core';
import { SvgIconComponent } from '../../../../shared/components/svg-icon/svg-icon.component';

import type { InputSignal } from '@angular/core';
import type { IconName } from '../../../../core/types/icon-name.type';

@Component({
  selector: 'app-settings-row',
  imports: [SvgIconComponent],
  templateUrl: './settings-row.component.html',
  styleUrl: './settings-row.component.scss',
})
export class SettingsRowComponent {
  public readonly rowId: InputSignal<string> = input.required<string>();

  public readonly icon: InputSignal<IconName> = input.required<IconName>();

  public readonly rowTitle: InputSignal<string> = input.required<string>();

  public readonly rowDescription: InputSignal<string> = input.required<string>();
}
