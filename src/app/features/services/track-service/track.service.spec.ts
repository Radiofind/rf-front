import { describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';
import { TrackService } from './track.service';
import { ApiService } from '../../../core/services/api/api.service';

import type { Observable } from 'rxjs';
import type { ITrack, ITrackDetails, IUploadTrackData } from '../../../core/models/track.model';

describe('TrackService', () => {
  it('uploads the track through the API', async () => {
    const data: IUploadTrackData = {
      title: 'Midnight Dreams',
      genres: ['DEEP_HOUSE'],
      description: null,
      audio: new File(['audio'], 'song.mp3'),
      cover: null,
    };
    const track = { id: 42 } as ITrack;
    const uploadTrack: ReturnType<typeof vi.fn> = vi.fn().mockReturnValue(of(track));
    TestBed.configureTestingModule({
      providers: [{ provide: ApiService, useValue: { uploadTrack: uploadTrack } }],
    });

    const result: ITrack = await firstValueFrom(TestBed.inject(TrackService).uploadTrack(data));

    expect(uploadTrack).toHaveBeenCalledExactlyOnceWith(data);
    expect(result).toBe(track);
  });

  it('reads the details of the track playing in the player', async () => {
    const details = { id: 42 } as ITrackDetails;
    const getListenerTrackDetails: ReturnType<typeof vi.fn> = vi.fn().mockReturnValue(of(details));
    TestBed.configureTestingModule({
      providers: [
        { provide: ApiService, useValue: { getListenerTrackDetails: getListenerTrackDetails } },
      ],
    });

    const result: ITrackDetails = await firstValueFrom(
      TestBed.inject(TrackService).getListenerDetails(42),
    );

    expect(getListenerTrackDetails).toHaveBeenCalledExactlyOnceWith(42);
    expect(result).toBe(details);
  });

  it.each([
    [
      'a page of own uploads',
      'getOwnTracks',
      [{ page: 0 }],
      (service: TrackService) => service.getOwnTracks({ page: 0 } as never),
    ],
    [
      'a page of the published tracks',
      'getCatalog',
      [{ page: 2 }],
      (service: TrackService) => service.getCatalog({ page: 2 } as never),
    ],
    [
      'a page of the library',
      'getLibrary',
      [{ page: 1 }],
      (service: TrackService) => service.getLibrary({ page: 1 } as never),
    ],
    [
      'the details of a library track',
      'getLibraryTrackDetails',
      [42],
      (service: TrackService) => service.getLibraryDetails(42),
    ],
    [
      'a report',
      'reportTrack',
      [42, { reason: 'SPAM' }],
      (service: TrackService) => service.report(42, { reason: 'SPAM' } as never),
    ],
    ['a play', 'recordTrackPlay', [42], (service: TrackService) => service.recordPlay(42)],
    [
      'a download',
      'recordTrackDownload',
      [42],
      (service: TrackService) => service.recordDownload(42),
    ],
    ['a like', 'likeTrack', [42], (service: TrackService) => service.setLiked(42, true)],
    ['a removed like', 'unlikeTrack', [42], (service: TrackService) => service.setLiked(42, false)],
    [
      'the details of an own track',
      'getTrackDetails',
      [42],
      (service: TrackService) => service.getDetails(42),
    ],
    [
      'an edit',
      'editTrack',
      [42, { title: 'New' }],
      (service: TrackService) => service.edit(42, { title: 'New' } as never),
    ],
    [
      'a cancelled submission',
      'cancelTrackSubmission',
      [42],
      (service: TrackService) => service.cancelSubmission(42),
    ],
    ['a submission', 'submitTrack', [42], (service: TrackService) => service.submitForReview(42)],
    ['a deletion', 'deleteTrack', [42], (service: TrackService) => service.delete(42)],
    [
      'the statistics',
      'getTrackStatistics',
      [42],
      (service: TrackService) => service.getStatistics(42),
    ],
    [
      'the playback schedule',
      'getPlaybackSchedule',
      [42],
      (service: TrackService) => service.getSchedule(42),
    ],
    [
      'a schedule change request',
      'requestScheduleChange',
      [42, { preferredAt: '2026-12-10T20:00:00Z', comment: null }],
      (service: TrackService) =>
        service.requestScheduleChange(42, { preferredAt: '2026-12-10T20:00:00Z', comment: null }),
    ],
    [
      'the rejection reason',
      'getRejectionReason',
      [42],
      (service: TrackService) => service.getRejectionReason(42),
    ],
  ])(
    'passes %s through to the api untouched',
    (
      _: string,
      method: string,
      args: unknown[],
      call: (service: TrackService) => Observable<unknown>,
    ) => {
      const response: unknown = { marker: method };
      const apiMethod: ReturnType<typeof vi.fn> = vi.fn().mockReturnValue(of(response));
      TestBed.configureTestingModule({
        providers: [{ provide: ApiService, useValue: { [method]: apiMethod } }],
      });
      let received: unknown;

      call(TestBed.inject(TrackService)).subscribe((value: unknown) => {
        received = value;
      });

      expect(apiMethod).toHaveBeenCalledExactlyOnceWith(...args);
      expect(received).toBe(response);
    },
  );
});
