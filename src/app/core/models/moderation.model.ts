import type { ModerationTrackSortEnum } from '../enums/moderation-track-sort.enum';
import type { RejectionReasonEnum } from '../enums/rejection-reason.enum';
import type { ReviewDecisionEnum } from '../enums/review-decision.enum';
import type { ReviewFlagTypeEnum } from '../enums/review-flag-type.enum';
import type { SortDirectionEnum } from '../enums/sort-direction.enum';
import type { TrackReportReasonEnum } from '../enums/track-report-reason.enum';
import type { TrackReportStatusEnum } from '../enums/track-report-status.enum';
import type { TrackStatus } from '../types/track-status.type';
import type { ITrackSummary } from './track.model';

export interface IAdminEndpoints {
  admin: string;
  tracks: string;
  overview: string;
  approve: string;
  reject: string;
  reports: string;
  dismiss: string;
}

export interface IModerationTrack {
  id: number;
  title: string;
  artistName: string;
  genres: string[];
  status: TrackStatus;
  durationSeconds: number | null;
  coverUrl: string | null;
  createdAt: string;
}

export interface IReviewFlag {
  type: ReviewFlagTypeEnum;
  matchedTrackId: number;
  matchedTrackTitle: string;
  matchedArtistName: string;
  similarity: number;
}

export interface ILatestReview {
  decision: ReviewDecisionEnum;
  reason: RejectionReasonEnum | null;
  comment: string | null;
  reviewerName: string | null;
  reviewedAt: string;
}

export interface IModerationTrackDetails {
  id: number;
  title: string;
  artistName: string;
  uploaderName: string;
  uploaderPublicId: string;
  genres: string[];
  description: string | null;
  status: TrackStatus;
  durationSeconds: number | null;
  audioFormat: string;
  audioSizeBytes: number;
  coverUrl: string | null;
  audioUrl: string;
  createdAt: string;
  updatedAt: string;
  openReports: number;
  flags: IReviewFlag[];
  latestReview: ILatestReview | null;
}

export interface IModerationOverview {
  total: number;
  pendingReview: number;
  approved: number;
  rejected: number;
  openReports: number;
}

export interface IModerationTrackQuery {
  status: TrackStatus | null;
  search: string;
  genre: string | null;
  sort: ModerationTrackSortEnum;
  direction: SortDirectionEnum;
  page: number;
  size: number;
}

export interface IApproveTrackData {
  comment: string | null;
}

export interface IRejectTrackData {
  reason: RejectionReasonEnum;
  comment: string;
}

export interface IModerationReport {
  id: number;
  track: ITrackSummary;
  reporterName: string;
  reporterPublicId: string;
  reason: TrackReportReasonEnum;
  comment: string | null;
  status: TrackReportStatusEnum;
  createdAt: string;
  closedAt: string | null;
}
