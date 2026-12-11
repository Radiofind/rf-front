import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SETTINGS_NAV_ITEMS } from '../../../features/constants/settings.constant';
import { TranslatePipe } from '../../../shared/pipes/translate/translate.pipe';
import { SvgIconComponent } from '../../../shared/components/svg-icon/svg-icon.component';

import type { ISettingsNavItem } from '../../../features/models/settings-nav-item.model';

@Component({
  selector: 'app-settings-page',
  templateUrl: './settings-page.component.html',
  styleUrl: './settings-page.component.scss',
  imports: [SvgIconComponent, RouterLink, RouterLinkActive, RouterOutlet, TranslatePipe],
})
export class SettingsPageComponent {
  protected readonly navItems: readonly ISettingsNavItem[] = SETTINGS_NAV_ITEMS;
}
