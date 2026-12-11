import { Component, input, output } from '@angular/core';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { TranslatePipe } from '../../../../shared/pipes/translate/translate.pipe';
import { FollowersEmptyStateEnum } from '../../../enums/followers-empty-state.enum';
import { SvgIconComponent } from '../../../../shared/components/svg-icon/svg-icon.component';

import type { InputSignal, OutputEmitterRef } from '@angular/core';

@Component({
  selector: 'app-followers-empty-state',
  templateUrl: './followers-empty-state.component.html',
  styleUrl: './followers-empty-state.component.scss',
  imports: [SvgIconComponent, EmptyStateComponent, TranslatePipe],
})
export class FollowersEmptyStateComponent {
  public readonly kind: InputSignal<FollowersEmptyStateEnum> =
    input.required<FollowersEmptyStateEnum>();

  public readonly search: InputSignal<string> = input<string>('');

  public readonly resetClicked: OutputEmitterRef<void> = output();

  public readonly retryClicked: OutputEmitterRef<void> = output();

  protected readonly kinds: typeof FollowersEmptyStateEnum = FollowersEmptyStateEnum;
}
