import { Component, inject, input, output } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Links } from '../../../../core/constants/links';
import { Constants } from '../../../../core/constants/constants';
import { FollowersSortEnum } from '../../../../core/enums/followers-sort.enum';
import { SortDirectionEnum } from '../../../../core/enums/sort-direction.enum';
import { GENRE_LABELS, SORT_ICONS, UNSORTED_ICON } from '../../../constants/my-uploads.constant';
import { FOLLOWER_VISIBLE_GENRES } from '../../../constants/followers.constant';
import { GenreLabelService } from '../../../services/genre-label-service/genre-label.service';
import { TranslatePipe } from '../../../../shared/pipes/translate/translate.pipe';
import { DateTimePipe } from '../../../../shared/pipes/date-time/date-time.pipe';
import { FollowButtonComponent } from '../../profile/follow-button/follow-button.component';
import { SvgIconComponent } from '../../../../shared/components/svg-icon/svg-icon.component';

import type { InputSignal, OutputEmitterRef } from '@angular/core';
import type { TranslationKey } from '../../../../core/types/translation.type';
import type { IFollowerRow } from '../../../models/follower-row.model';
import type { IconName } from '../../../../core/types/icon-name.type';

@Component({
  selector: 'app-followers-table',
  templateUrl: './followers-table.component.html',
  styleUrl: './followers-table.component.scss',
  imports: [
    SvgIconComponent,
    NgTemplateOutlet,
    RouterLink,
    TranslatePipe,
    DateTimePipe,
    FollowButtonComponent,
  ],
})
export class FollowersTableComponent {
  private readonly genreLabels: GenreLabelService = inject(GenreLabelService);

  public readonly rows: InputSignal<readonly IFollowerRow[]> =
    input.required<readonly IFollowerRow[]>();

  public readonly activeSort: InputSignal<FollowersSortEnum> = input.required<FollowersSortEnum>();

  public readonly direction: InputSignal<SortDirectionEnum> = input<SortDirectionEnum>(
    SortDirectionEnum.DESC,
  );

  public readonly isLoading: InputSignal<boolean> = input<boolean>(false);

  public readonly sortSelected: OutputEmitterRef<FollowersSortEnum> = output<FollowersSortEnum>();

  public readonly followClicked: OutputEmitterRef<string> = output<string>();

  public readonly unfollowClicked: OutputEmitterRef<string> = output<string>();

  protected readonly sorts: typeof FollowersSortEnum = FollowersSortEnum;

  protected readonly visibleGenres: number = FOLLOWER_VISIBLE_GENRES;

  protected readonly emptyValue: string = Constants.EMPTY_VALUE_DASH;

  protected sortIcon(sort: FollowersSortEnum): IconName {
    return sort === this.activeSort() ? SORT_ICONS[this.direction()] : UNSORTED_ICON;
  }

  protected ariaSort(sort: FollowersSortEnum): string {
    if (sort !== this.activeSort()) {
      return Constants.ARIA_SORT_NONE;
    }

    return this.direction() === SortDirectionEnum.ASC
      ? Constants.ARIA_SORT_ASCENDING
      : Constants.ARIA_SORT_DESCENDING;
  }

  protected profileLink(row: IFollowerRow): string {
    return Links.userProfileUrl(row.publicId);
  }

  protected genreLabel(genre: string): TranslationKey | null {
    return GENRE_LABELS.get(genre) ?? null;
  }

  protected hiddenGenres(row: IFollowerRow): string {
    return this.genreLabels.join(row.genres.slice(this.visibleGenres)) ?? Constants.EMPTY_STRING;
  }
}
