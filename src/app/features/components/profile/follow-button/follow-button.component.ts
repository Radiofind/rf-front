import { Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '../../../../shared/pipes/translate/translate.pipe';
import { SvgIconComponent } from '../../../../shared/components/svg-icon/svg-icon.component';

import type { InputSignal, OutputEmitterRef, Signal } from '@angular/core';
import type { TranslationKey } from '../../../../core/types/translation.type';

@Component({
  selector: 'app-follow-button',
  templateUrl: './follow-button.component.html',
  styleUrl: './follow-button.component.scss',
  imports: [SvgIconComponent, TranslatePipe],
})
export class FollowButtonComponent {
  public readonly name: InputSignal<string> = input.required<string>();

  public readonly following: InputSignal<boolean> = input<boolean>(false);

  public readonly pending: InputSignal<boolean> = input<boolean>(false);

  public readonly followBack: InputSignal<boolean> = input<boolean>(false);

  public readonly followClicked: OutputEmitterRef<void> = output();

  public readonly unfollowClicked: OutputEmitterRef<void> = output();

  protected readonly label: Signal<TranslationKey> = computed<TranslationKey>(() => {
    if (this.following()) {
      return 'publicProfile.unfollow';
    }

    return this.followBack() ? 'followers.followBack' : 'publicProfile.follow';
  });

  protected readonly hint: Signal<TranslationKey> = computed<TranslationKey>(() => {
    if (this.following()) {
      return 'publicProfile.unfollowHint';
    }

    return this.followBack() ? 'followers.followBackHint' : 'publicProfile.followHint';
  });

  public onClick(): void {
    if (this.following()) {
      this.unfollowClicked.emit();
      return;
    }

    this.followClicked.emit();
  }
}
