import type { TrackReportStatusEnum } from '../../core/enums/track-report-status.enum';
import type { IModerationOverview } from '../../core/models/moderation.model';
import type { TrackStatus } from '../../core/types/track-status.type';
import type { TranslationKey } from '../../core/types/translation.type';
import type { RejectionReasonEnum } from '../../core/enums/rejection-reason.enum';
import type { IconName } from '../../core/types/icon-name.type';

export type ModerationKpiTone = 'neutral' | 'pending' | 'approved' | 'rejected';

export interface IModerationKpi {
  id: string;
  label: TranslationKey;
  icon: IconName;
  tone: ModerationKpiTone;
  value: (overview: IModerationOverview) => number;
}

export interface IModerationStatusTab {
  status: TrackStatus | null;
  label: TranslationKey;
  count: (overview: IModerationOverview) => number;
}

export interface IReportStatusTab {
  status: TrackReportStatusEnum;
  label: TranslationKey;
}

export interface IRejectTrackForm {
  reason: string;
  comment: string;
}

export interface IRejectTrackDialogData {
  title: string;
  artistName: string;
  comment: string;
  isTakedown: boolean;
}

export interface IRejectionDecision {
  reason: RejectionReasonEnum;
  comment: string;
}
