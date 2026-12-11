import { Component, input, output, signal } from '@angular/core';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { Constants } from '../../../../core/constants/constants';
import { formatPlaybackTime } from '../../../../shared/helpers/player/player.helpers';
import { CompactNumberPipe } from '../../../../shared/pipes/compact-number/compact-number.pipe';
import { TranslatePipe } from '../../../../shared/pipes/translate/translate.pipe';
import { SvgIconComponent } from '../../../../shared/components/svg-icon/svg-icon.component';

import type { InputSignal, OutputEmitterRef, WritableSignal } from '@angular/core';
import type { ITrack } from '../../../../core/models/track.model';
import type { IconName } from '../../../../core/types/icon-name.type';

@Component({
  selector: 'app-profile-tracks',
  templateUrl: './profile-tracks.component.html',
  styleUrl: './profile-tracks.component.scss',
  imports: [SvgIconComponent, EmptyStateComponent, CompactNumberPipe, TranslatePipe],
})
export class ProfileTracksComponent {
  public readonly tracks: InputSignal<readonly ITrack[] | null> = input<readonly ITrack[] | null>(
    null,
  );

  public readonly hasMore: InputSignal<boolean> = input<boolean>(false);

  public readonly isLoading: InputSignal<boolean> = input<boolean>(false);

  public readonly canPlay: InputSignal<boolean> = input<boolean>(false);

  public readonly currentTrackId: InputSignal<number | null> = input<number | null>(null);

  public readonly isPlaying: InputSignal<boolean> = input<boolean>(false);

  public readonly playToggled: OutputEmitterRef<ITrack> = output<ITrack>();

  public readonly moreClicked: OutputEmitterRef<void> = output();

  protected readonly brokenCovers: WritableSignal<ReadonlySet<string>> = signal<
    ReadonlySet<string>
  >(new Set<string>());

  protected readonly playIcon: IconName = Constants.PLAYER_PLAY_ICON;

  protected readonly pauseIcon: IconName = Constants.PLAYER_PAUSE_ICON;

  protected readonly likeIcon: IconName = Constants.PLAYER_LIKE_ICON;

  protected readonly likedIcon: IconName = Constants.PLAYER_LIKED_ICON;

  protected durationLabel(seconds: number | null): string {
    return seconds === null ? Constants.EMPTY_VALUE_DASH : formatPlaybackTime(seconds);
  }

  public onCoverError(coverUrl: string): void {
    this.brokenCovers.update((covers: ReadonlySet<string>) => new Set([...covers, coverUrl]));
  }
}
