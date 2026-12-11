import { Component, computed, input, signal, viewChild } from '@angular/core';
import { Constants } from '../../../../core/constants/constants';
import { formatPlaybackTime } from '../../../../shared/helpers/player/player.helpers';
import { TranslatePipe } from '../../../../shared/pipes/translate/translate.pipe';
import { SvgIconComponent } from '../../../../shared/components/svg-icon/svg-icon.component';

import type { ElementRef, InputSignal, Signal, WritableSignal } from '@angular/core';
import type { IconName } from '../../../../core/types/icon-name.type';

@Component({
  selector: 'app-review-audio',
  templateUrl: './review-audio.component.html',
  styleUrl: './review-audio.component.scss',
  imports: [SvgIconComponent, TranslatePipe],
})
export class ReviewAudioComponent {
  private readonly audio: Signal<ElementRef<HTMLAudioElement>> =
    viewChild.required<ElementRef<HTMLAudioElement>>('audio');

  public readonly audioUrl: InputSignal<string> = input.required<string>();

  public readonly trackTitle: InputSignal<string> = input.required<string>();

  public readonly durationSeconds: InputSignal<number | null> = input<number | null>(null);

  protected readonly playIcon: IconName = Constants.PLAYER_PLAY_ICON;

  protected readonly pauseIcon: IconName = Constants.PLAYER_PAUSE_ICON;

  protected readonly isPlaying: WritableSignal<boolean> = signal<boolean>(false);

  protected readonly isMuted: WritableSignal<boolean> = signal<boolean>(false);

  protected readonly currentTime: WritableSignal<number> = signal<number>(Constants.ZERO);

  private readonly loadedDuration: WritableSignal<number | null> = signal<number | null>(null);

  protected readonly duration: Signal<number> = computed<number>(
    () => this.loadedDuration() ?? this.durationSeconds() ?? Constants.ZERO,
  );

  protected readonly timeLabel: Signal<string> = computed<string>(
    () => `${formatPlaybackTime(this.currentTime())} / ${formatPlaybackTime(this.duration())}`,
  );

  public onToggle(): void {
    const element: HTMLAudioElement = this.audio().nativeElement;

    if (element.paused) {
      void element.play();
      return;
    }

    element.pause();
  }

  public onSeek(event: Event): void {
    this.audio().nativeElement.currentTime = Number((event.target as HTMLInputElement).value);
  }

  public onMuteToggle(): void {
    const element: HTMLAudioElement = this.audio().nativeElement;
    element.muted = !element.muted;
    this.isMuted.set(element.muted);
  }

  public onTimeUpdate(): void {
    this.currentTime.set(this.audio().nativeElement.currentTime);
  }

  public onMetadataLoaded(): void {
    const seconds: number = this.audio().nativeElement.duration;
    this.loadedDuration.set(Number.isFinite(seconds) ? seconds : null);
  }

  public onPlayingChange(isPlaying: boolean): void {
    this.isPlaying.set(isPlaying);
  }
}
