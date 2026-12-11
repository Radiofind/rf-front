import { Component, computed, input } from '@angular/core';
import { ICON_SPRITE_URL } from '../../../core/constants/icon-sprite.constant';

import type { InputSignal, Signal } from '@angular/core';
import type { IconName } from '../../../core/types/icon-name.type';

@Component({
  selector: 'i[appIcon]',
  templateUrl: './svg-icon.component.html',
  styleUrl: './svg-icon.component.scss',
})
export class SvgIconComponent {
  public readonly icon: InputSignal<IconName> = input.required<IconName>({ alias: 'appIcon' });

  protected readonly href: Signal<string> = computed<string>(
    () => `${ICON_SPRITE_URL}#${this.icon()}`,
  );
}
