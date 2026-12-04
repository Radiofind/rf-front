import type { TrackDetailsSourceEnum } from '../enums/track-details-source.enum';

export interface ITrackDialogData {
  trackId: number;
}

export interface ITrackDetailsDialogData extends ITrackDialogData {
  isEditing: boolean;
  source: TrackDetailsSourceEnum;
}

export interface ITrackReportDialogData extends ITrackDialogData {
  title: string;
  artistName: string;
}
