import { describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';
import { ModerationService } from './moderation.service';
import { ApiService } from '../../../core/services/api/api.service';
import { ModerationTrackSortEnum } from '../../../core/enums/moderation-track-sort.enum';
import { RejectionReasonEnum } from '../../../core/enums/rejection-reason.enum';
import { SortDirectionEnum } from '../../../core/enums/sort-direction.enum';
import { TrackReportStatusEnum } from '../../../core/enums/track-report-status.enum';

import type {
  IModerationOverview,
  IModerationTrackDetails,
  IModerationTrackQuery,
} from '../../../core/models/moderation.model';

describe('ModerationService', () => {
  const serviceWith = (api: Partial<Record<keyof ApiService, unknown>>): ModerationService => {
    TestBed.configureTestingModule({ providers: [{ provide: ApiService, useValue: api }] });

    return TestBed.inject(ModerationService);
  };

  it('lists the tracks of the moderation query', async () => {
    const query: IModerationTrackQuery = {
      status: null,
      search: 'neon',
      genre: null,
      sort: ModerationTrackSortEnum.TITLE,
      direction: SortDirectionEnum.ASC,
      page: 0,
      size: 10,
    };
    const page = { items: [], page: 0, size: 10, totalElements: 0, hasNext: false };
    const getModerationTracks: ReturnType<typeof vi.fn> = vi.fn().mockReturnValue(of(page));

    const result = await firstValueFrom(
      serviceWith({ getModerationTracks: getModerationTracks }).getTracks(query),
    );

    expect(getModerationTracks).toHaveBeenCalledExactlyOnceWith(query);
    expect(result).toBe(page);
  });

  it('reads the overview counters', async () => {
    const overview: IModerationOverview = {
      total: 3,
      pendingReview: 1,
      approved: 1,
      rejected: 1,
      openReports: 0,
    };

    const result: IModerationOverview = await firstValueFrom(
      serviceWith({ getModerationOverview: () => of(overview) }).getOverview(),
    );

    expect(result).toBe(overview);
  });

  it('reads the details of one track', async () => {
    const details = { id: 42 } as IModerationTrackDetails;
    const getModerationTrackDetails: ReturnType<typeof vi.fn> = vi
      .fn()
      .mockReturnValue(of(details));

    const result: IModerationTrackDetails = await firstValueFrom(
      serviceWith({ getModerationTrackDetails: getModerationTrackDetails }).getDetails(42),
    );

    expect(getModerationTrackDetails).toHaveBeenCalledExactlyOnceWith(42);
    expect(result).toBe(details);
  });

  it('approves a track with the moderator comment', async () => {
    const approveTrack: ReturnType<typeof vi.fn> = vi.fn().mockReturnValue(of(undefined));

    await firstValueFrom(
      serviceWith({ approveTrack: approveTrack }).approve(42, { comment: 'Nice' }),
    );

    expect(approveTrack).toHaveBeenCalledExactlyOnceWith(42, { comment: 'Nice' });
  });

  it('rejects a track with the reason and comment', async () => {
    const rejectTrack: ReturnType<typeof vi.fn> = vi.fn().mockReturnValue(of(undefined));

    await firstValueFrom(
      serviceWith({ rejectTrack: rejectTrack }).reject(42, {
        reason: RejectionReasonEnum.DUPLICATE,
        comment: 'Same as before',
      }),
    );

    expect(rejectTrack).toHaveBeenCalledExactlyOnceWith(42, {
      reason: RejectionReasonEnum.DUPLICATE,
      comment: 'Same as before',
    });
  });

  it('lists the reports of one status page by page', async () => {
    const getModerationReports: ReturnType<typeof vi.fn> = vi
      .fn()
      .mockReturnValue(of({ items: [], page: 1, size: 10, totalElements: 0, hasNext: false }));

    await firstValueFrom(
      serviceWith({ getModerationReports: getModerationReports }).getReports(
        TrackReportStatusEnum.RESOLVED,
        1,
        10,
      ),
    );

    expect(getModerationReports).toHaveBeenCalledExactlyOnceWith(
      TrackReportStatusEnum.RESOLVED,
      1,
      10,
    );
  });

  it('dismisses a report', async () => {
    const dismissReport: ReturnType<typeof vi.fn> = vi.fn().mockReturnValue(of(undefined));

    await firstValueFrom(serviceWith({ dismissReport: dismissReport }).dismissReport(5));

    expect(dismissReport).toHaveBeenCalledExactlyOnceWith(5);
  });
});
