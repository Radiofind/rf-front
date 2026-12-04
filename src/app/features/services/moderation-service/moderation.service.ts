import { inject, Service } from '@angular/core';
import { ApiService } from '../../../core/services/api/api.service';

import type { Observable } from 'rxjs';
import type { TrackReportStatusEnum } from '../../../core/enums/track-report-status.enum';
import type { IPage } from '../../../core/models/page.model';
import type {
  IApproveTrackData,
  IModerationOverview,
  IModerationReport,
  IModerationTrack,
  IModerationTrackDetails,
  IModerationTrackQuery,
  IRejectTrackData,
} from '../../../core/models/moderation.model';

@Service()
export class ModerationService {
  private readonly apiService: ApiService = inject(ApiService);

  public getTracks(query: IModerationTrackQuery): Observable<IPage<IModerationTrack>> {
    return this.apiService.getModerationTracks(query);
  }

  public getOverview(): Observable<IModerationOverview> {
    return this.apiService.getModerationOverview();
  }

  public getDetails(trackId: number): Observable<IModerationTrackDetails> {
    return this.apiService.getModerationTrackDetails(trackId);
  }

  public approve(trackId: number, data: IApproveTrackData): Observable<void> {
    return this.apiService.approveTrack(trackId, data);
  }

  public reject(trackId: number, data: IRejectTrackData): Observable<void> {
    return this.apiService.rejectTrack(trackId, data);
  }

  public getReports(
    status: TrackReportStatusEnum,
    page: number,
    size: number,
  ): Observable<IPage<IModerationReport>> {
    return this.apiService.getModerationReports(status, page, size);
  }

  public dismissReport(reportId: number): Observable<void> {
    return this.apiService.dismissReport(reportId);
  }
}
