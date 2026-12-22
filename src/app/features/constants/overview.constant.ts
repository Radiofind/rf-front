import { CatalogSortEnum } from '../../core/enums/catalog-sort.enum';
import { SortDirectionEnum } from '../../core/enums/sort-direction.enum';
import { TrackActionEnum } from '../../core/enums/track-action.enum';
import { withoutForbiddenDownload } from './track-actions.constant';

import type { ITrack } from '../../core/models/track.model';
import type { TranslationKey } from '../../core/types/translation.type';
import type { ITracksTableConfig } from '../models/tracks-table.model';

export const DEFAULT_OVERVIEW_SORT: CatalogSortEnum = CatalogSortEnum.UPLOADED;

export const OVERVIEW_FIRST_SORT_DIRECTION: Readonly<Record<CatalogSortEnum, SortDirectionEnum>> = {
  [CatalogSortEnum.TITLE]: SortDirectionEnum.ASC,
  [CatalogSortEnum.DURATION]: SortDirectionEnum.DESC,
  [CatalogSortEnum.PLAYS]: SortDirectionEnum.DESC,
  [CatalogSortEnum.LIKES]: SortDirectionEnum.DESC,
  [CatalogSortEnum.UPLOADED]: SortDirectionEnum.DESC,
};

function libraryActionOf(track: ITrack): TrackActionEnum {
  return track.liked ? TrackActionEnum.REMOVE_FROM_LIBRARY : TrackActionEnum.ADD_TO_LIBRARY;
}

function allOverviewActionsOf(track: ITrack): readonly TrackActionEnum[] {
  if (track.own) {
    return [TrackActionEnum.DETAILS, libraryActionOf(track), TrackActionEnum.DOWNLOAD];
  }

  return [
    TrackActionEnum.DETAILS,
    TrackActionEnum.GO_TO_ARTIST_PROFILE,
    libraryActionOf(track),
    TrackActionEnum.DOWNLOAD,
    TrackActionEnum.REPORT,
  ];
}

export function overviewActionsOf(track: ITrack): readonly TrackActionEnum[] {
  return withoutForbiddenDownload(track, allOverviewActionsOf(track));
}

export const OVERVIEW_TABLE_CONFIG: ITracksTableConfig<CatalogSortEnum> = {
  sorts: {
    title: CatalogSortEnum.TITLE,
    duration: CatalogSortEnum.DURATION,
    plays: CatalogSortEnum.PLAYS,
    likes: CatalogSortEnum.LIKES,
    date: CatalogSortEnum.UPLOADED,
  },
  dateLabel: 'myUploads.columns.uploaded',
  dateOf: (track: ITrack): string => track.createdAt,
  hasStatus: false,
  actionsOf: overviewActionsOf,
};

export const OVERVIEW_MESSAGES = {
  added: 'messages.trackAddedToLibrary',
  removed: 'messages.trackRemovedFromLibrary',
  reported: 'messages.trackReported',
  likeFailed: 'messages.likeFailed',
} as const satisfies Record<string, TranslationKey>;
