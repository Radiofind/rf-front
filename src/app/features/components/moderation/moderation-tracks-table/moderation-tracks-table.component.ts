import { Component, input, output, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Constants } from '../../../../core/constants/constants';
import { ModerationTrackSortEnum } from '../../../../core/enums/moderation-track-sort.enum';
import { SortDirectionEnum } from '../../../../core/enums/sort-direction.enum';
import { GENRE_LABELS, SORT_ICONS, UNSORTED_ICON } from '../../../constants/my-uploads.constant';
import { MODERATION_STATUS_LABELS } from '../../../constants/moderation.constant';
import { formatPlaybackTime } from '../../../../shared/helpers/player/player.helpers';
import { TranslatePipe } from '../../../../shared/pipes/translate/translate.pipe';
import { DateTimePipe } from '../../../../shared/pipes/date-time/date-time.pipe';
import { SvgIconComponent } from '../../../../shared/components/svg-icon/svg-icon.component';

import type { InputSignal, OutputEmitterRef, WritableSignal } from '@angular/core';
import type { IModerationTrack } from '../../../../core/models/moderation.model';
import type { TrackStatus } from '../../../../core/types/track-status.type';
import type { TranslationKey } from '../../../../core/types/translation.type';
import type { IconName } from '../../../../core/types/icon-name.type';

@Component({
  selector: 'app-moderation-tracks-table',
  templateUrl: './moderation-tracks-table.component.html',
  styleUrl: './moderation-tracks-table.component.scss',
  imports: [SvgIconComponent, NgTemplateOutlet, TranslatePipe, DateTimePipe],
})
export class ModerationTracksTableComponent {
  public readonly tracks: InputSignal<readonly IModerationTrack[]> =
    input.required<readonly IModerationTrack[]>();

  public readonly activeSort: InputSignal<ModerationTrackSortEnum> =
    input.required<ModerationTrackSortEnum>();

  public readonly direction: InputSignal<SortDirectionEnum> = input<SortDirectionEnum>(
    SortDirectionEnum.ASC,
  );

  public readonly selectedTrackId: InputSignal<number | null> = input<number | null>(null);

  public readonly isLoading: InputSignal<boolean> = input<boolean>(false);

  public readonly sortSelected: OutputEmitterRef<ModerationTrackSortEnum> =
    output<ModerationTrackSortEnum>();

  public readonly trackSelected: OutputEmitterRef<number> = output<number>();

  protected readonly sorts: typeof ModerationTrackSortEnum = ModerationTrackSortEnum;

  protected readonly brokenCovers: WritableSignal<ReadonlySet<string>> = signal<
    ReadonlySet<string>
  >(new Set<string>());

  protected sortIcon(sort: ModerationTrackSortEnum): IconName {
    return sort === this.activeSort() ? SORT_ICONS[this.direction()] : UNSORTED_ICON;
  }

  protected ariaSort(sort: ModerationTrackSortEnum): string {
    if (sort !== this.activeSort()) {
      return Constants.ARIA_SORT_NONE;
    }

    return this.direction() === SortDirectionEnum.ASC
      ? Constants.ARIA_SORT_ASCENDING
      : Constants.ARIA_SORT_DESCENDING;
  }

  protected durationLabel(seconds: number | null): string {
    return seconds === null ? Constants.EMPTY_VALUE_DASH : formatPlaybackTime(seconds);
  }

  protected statusLabel(status: TrackStatus): TranslationKey {
    return MODERATION_STATUS_LABELS[status];
  }

  protected genreLabel(genre: string): TranslationKey | null {
    return GENRE_LABELS.get(genre) ?? null;
  }

  public onCoverError(coverUrl: string): void {
    this.brokenCovers.update((covers: ReadonlySet<string>) => new Set([...covers, coverUrl]));
  }
}
