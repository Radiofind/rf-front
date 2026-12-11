import { Component, input } from '@angular/core';
import { SvgIconComponent } from '../svg-icon/svg-icon.component';

import type { InputSignal } from '@angular/core';
import type { IconName } from '../../../core/types/icon-name.type';

@Component({
  selector: 'app-icon',
  imports: [SvgIconComponent],
  templateUrl: './icon.component.html',
  styleUrl: './icon.component.scss',
})
export class IconComponent {
  public readonly icon: InputSignal<IconName | null> = input<IconName | null>(null);

  public readonly iconMinWidth: InputSignal<string | null> = input<string | null>(null);

  public readonly iconHeight: InputSignal<string | null> = input<string | null>(null);

  public readonly iconBorderRadius: InputSignal<string | null> = input<string | null>(null);

  public readonly iconFontSize: InputSignal<string | null> = input<string | null>(null);
}
