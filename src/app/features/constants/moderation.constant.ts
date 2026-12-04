import { ModerationTrackSortEnum } from '../../core/enums/moderation-track-sort.enum';
import { RejectionReasonEnum } from '../../core/enums/rejection-reason.enum';
import { ReviewDecisionEnum } from '../../core/enums/review-decision.enum';
import { ReviewFlagTypeEnum } from '../../core/enums/review-flag-type.enum';
import { SortDirectionEnum } from '../../core/enums/sort-direction.enum';
import { TrackReportReasonEnum } from '../../core/enums/track-report-reason.enum';
import { TrackReportStatusEnum } from '../../core/enums/track-report-status.enum';
import { TrackStatusEnum } from '../../core/enums/track-status.enum';

import type { IModerationOverview } from '../../core/models/moderation.model';
import type { TrackStatus } from '../../core/types/track-status.type';
import type { TranslationKey } from '../../core/types/translation.type';
import type { ISelectOption } from '../../shared/models/select-option.model';
import type {
  IModerationKpi,
  IModerationStatusTab,
  IReportStatusTab,
} from '../models/moderation-view.model';

export const DEFAULT_MODERATION_PAGE_SIZE: number = 10;

export const MODERATION_SEARCH_DEBOUNCE_MS: number = 300;

export const MODERATION_VISIBLE_PAGES: number = 5;

export const MODERATION_COMMENT_MAX_LENGTH: number = 500;

export const MODERATION_COMMENT_ROWS: number = 3;

export const REJECTION_COMMENT_ROWS: number = 4;

export const DEFAULT_MODERATION_STATUS: TrackStatus = TrackStatusEnum.PENDING_REVIEW;

export const DEFAULT_MODERATION_SORT: ModerationTrackSortEnum = ModerationTrackSortEnum.UPLOADED;

export const MODERATION_FIRST_SORT_DIRECTION: Readonly<
  Record<ModerationTrackSortEnum, SortDirectionEnum>
> = {
  [ModerationTrackSortEnum.TITLE]: SortDirectionEnum.ASC,
  [ModerationTrackSortEnum.ARTIST]: SortDirectionEnum.ASC,
  [ModerationTrackSortEnum.DURATION]: SortDirectionEnum.DESC,
  [ModerationTrackSortEnum.UPLOADED]: SortDirectionEnum.ASC,
};

export const MODERATION_STATUS_TABS: readonly IModerationStatusTab[] = [
  {
    status: null,
    label: 'moderation.tabs.all',
    count: (overview: IModerationOverview) => overview.total,
  },
  {
    status: TrackStatusEnum.PENDING_REVIEW,
    label: 'moderation.tabs.pending',
    count: (overview: IModerationOverview) => overview.pendingReview,
  },
  {
    status: TrackStatusEnum.APPROVED,
    label: 'moderation.tabs.approved',
    count: (overview: IModerationOverview) => overview.approved,
  },
  {
    status: TrackStatusEnum.REJECTED,
    label: 'moderation.tabs.needsChanges',
    count: (overview: IModerationOverview) => overview.rejected,
  },
];

export const MODERATION_KPIS: readonly IModerationKpi[] = [
  {
    id: 'total',
    label: 'moderation.kpi.total',
    iconClass: 'bx bx-music',
    tone: 'neutral',
    value: (overview: IModerationOverview) => overview.total,
  },
  {
    id: 'pending',
    label: 'moderation.kpi.pending',
    iconClass: 'bx bx-clock',
    tone: 'pending',
    value: (overview: IModerationOverview) => overview.pendingReview,
  },
  {
    id: 'approved',
    label: 'moderation.kpi.approved',
    iconClass: 'bx bx-check-circle',
    tone: 'approved',
    value: (overview: IModerationOverview) => overview.approved,
  },
  {
    id: 'rejected',
    label: 'moderation.kpi.needsChanges',
    iconClass: 'bx bx-alert-triangle',
    tone: 'rejected',
    value: (overview: IModerationOverview) => overview.rejected,
  },
];

export const MODERATION_STATUS_LABELS: Readonly<Record<TrackStatus, TranslationKey>> = {
  [TrackStatusEnum.DRAFT]: 'myUploads.status.draft',
  [TrackStatusEnum.PENDING_REVIEW]: 'moderation.status.pending',
  [TrackStatusEnum.APPROVED]: 'moderation.status.approved',
  [TrackStatusEnum.REJECTED]: 'moderation.status.needsChanges',
};

export const REJECTION_REASON_LABELS: Readonly<Record<RejectionReasonEnum, TranslationKey>> = {
  [RejectionReasonEnum.AUDIO_QUALITY]: 'moderation.rejectionReasons.audioQuality',
  [RejectionReasonEnum.COPYRIGHT]: 'moderation.rejectionReasons.copyright',
  [RejectionReasonEnum.INAPPROPRIATE_CONTENT]: 'moderation.rejectionReasons.inappropriateContent',
  [RejectionReasonEnum.MISLEADING_METADATA]: 'moderation.rejectionReasons.misleadingMetadata',
  [RejectionReasonEnum.DUPLICATE]: 'moderation.rejectionReasons.duplicate',
  [RejectionReasonEnum.OTHER]: 'moderation.rejectionReasons.other',
};

export const REJECTION_REASON_OPTIONS: readonly ISelectOption<
  RejectionReasonEnum,
  TranslationKey
>[] = Object.values(RejectionReasonEnum).map((reason: RejectionReasonEnum) => ({
  value: reason,
  label: REJECTION_REASON_LABELS[reason],
}));

export const REVIEW_DECISION_LABELS: Readonly<Record<ReviewDecisionEnum, TranslationKey>> = {
  [ReviewDecisionEnum.APPROVED]: 'moderation.review.decisionApproved',
  [ReviewDecisionEnum.REJECTED]: 'moderation.review.decisionRejected',
};

export const REVIEW_FLAG_LABELS: Readonly<Record<ReviewFlagTypeEnum, TranslationKey>> = {
  [ReviewFlagTypeEnum.MATCHES_OTHER_USERS_TRACK]: 'moderation.flags.matchesOtherUsersTrack',
  [ReviewFlagTypeEnum.RESEMBLES_OWN_TRACK]: 'moderation.flags.resemblesOwnTrack',
  [ReviewFlagTypeEnum.REUPLOAD_OF_REJECTED_TRACK]: 'moderation.flags.reuploadOfRejectedTrack',
};

export const REPORT_REASON_LABELS: Readonly<Record<TrackReportReasonEnum, TranslationKey>> = {
  [TrackReportReasonEnum.COPYRIGHT_INFRINGEMENT]:
    'mediaLibrary.report.reasons.copyrightInfringement',
  [TrackReportReasonEnum.OFFENSIVE_CONTENT]: 'mediaLibrary.report.reasons.offensiveContent',
  [TrackReportReasonEnum.SPAM]: 'mediaLibrary.report.reasons.spam',
  [TrackReportReasonEnum.MISLEADING_INFORMATION]:
    'mediaLibrary.report.reasons.misleadingInformation',
  [TrackReportReasonEnum.POOR_AUDIO_QUALITY]: 'mediaLibrary.report.reasons.poorAudioQuality',
  [TrackReportReasonEnum.OTHER]: 'mediaLibrary.report.reasons.other',
};

export const REPORT_STATUS_TABS: readonly IReportStatusTab[] = [
  { status: TrackReportStatusEnum.OPEN, label: 'moderationReports.tabs.open' },
  { status: TrackReportStatusEnum.RESOLVED, label: 'moderationReports.tabs.resolved' },
  { status: TrackReportStatusEnum.DISMISSED, label: 'moderationReports.tabs.dismissed' },
];

export const MODERATION_MESSAGES = {
  approved: 'moderation.messages.approved',
  rejected: 'moderation.messages.rejected',
  alreadyDecided: 'moderation.messages.alreadyDecided',
  decisionFailed: 'moderation.messages.decisionFailed',
  reportDismissed: 'moderationReports.messages.dismissed',
  reportActionFailed: 'moderationReports.messages.actionFailed',
} as const satisfies Record<string, TranslationKey>;
