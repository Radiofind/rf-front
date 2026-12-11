import { Component, input, output } from '@angular/core';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { TranslatePipe } from '../../../../shared/pipes/translate/translate.pipe';
import { OverviewEmptyStateEnum } from '../../../enums/overview-empty-state.enum';
import { SvgIconComponent } from '../../../../shared/components/svg-icon/svg-icon.component';

import type { InputSignal, OutputEmitterRef } from '@angular/core';

@Component({
  selector: 'app-overview-empty-state',
  templateUrl: './overview-empty-state.component.html',
  styleUrl: './overview-empty-state.component.scss',
  imports: [SvgIconComponent, EmptyStateComponent, TranslatePipe],
})
export class OverviewEmptyStateComponent {
  public readonly kind: InputSignal<OverviewEmptyStateEnum> =
    input.required<OverviewEmptyStateEnum>();

  public readonly search: InputSignal<string> = input<string>('');

  public readonly resetClicked: OutputEmitterRef<void> = output();

  public readonly retryClicked: OutputEmitterRef<void> = output();

  protected readonly kinds: typeof OverviewEmptyStateEnum = OverviewEmptyStateEnum;
}
