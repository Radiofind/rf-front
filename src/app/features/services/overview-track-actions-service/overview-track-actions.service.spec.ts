import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';
import { OverviewTrackActionsService } from './overview-track-actions.service';
import { ModalService } from '../../../shared/services/modal-service/modal.service';
import { TrackActionEnum } from '../../../core/enums/track-action.enum';
import { TrackStatusEnum } from '../../../core/enums/track-status.enum';
import { OverviewPageActions } from '../../../store/ui/overview-page.actions';
import { TrackDetailsModalComponent } from '../../dialogs/track-details-modal/track-details-modal.component';
import { ReportTrackModalComponent } from '../../dialogs/report-track-modal/report-track-modal.component';
import { TrackDetailsSourceEnum } from '../../enums/track-details-source.enum';
import { TrackDownloadService } from '../track-download-service/track-download.service';

import type { ITrack } from '../../../core/models/track.model';

describe('OverviewTrackActionsService', () => {
  const track: ITrack = {
    id: 42,
    title: 'Midnight Dreams',
    artistName: 'Neon Lights',
    artistPublicId: '6f1c2b4e-3d5a-4c8e-9b7f-1a2b3c4d5e6f',
    genres: ['AMBIENT'],
    description: null,
    status: TrackStatusEnum.APPROVED,
    audioFormat: 'MP3',
    audioSizeBytes: 1024,
    durationSeconds: 214,
    coverUrl: null,
    audioUrl: '/api/tracks/42/audio?token=signed',
    playsCount: 0,
    likesCount: 1,
    liked: false,
    own: false,
    downloadable: true,
    createdAt: '2025-04-28T14:32:00Z',
    likedAt: null,
  };

  let open: ReturnType<typeof vi.fn>;
  let service: OverviewTrackActionsService;
  let dispatch: ReturnType<typeof vi.spyOn>;
  let download: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    TestBed.resetTestingModule();
    open = vi.fn().mockReturnValue({ closed: of(true) });
    download = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        provideMockStore(),
        { provide: ModalService, useValue: { open: open } },
        { provide: TrackDownloadService, useValue: { download: download } },
      ],
    });
    service = TestBed.inject(OverviewTrackActionsService);
    dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows the published details of the track, never for editing', () => {
    service.run(track, TrackActionEnum.DETAILS);

    expect(open).toHaveBeenCalledWith(
      TrackDetailsModalComponent,
      expect.objectContaining({
        data: { trackId: 42, isEditing: false, source: TrackDetailsSourceEnum.LISTENER },
      }),
    );
  });

  it('navigates to the profile of the artist who uploaded the track', () => {
    const navigateByUrl = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    service.run(track, TrackActionEnum.GO_TO_ARTIST_PROFILE);

    expect(navigateByUrl).toHaveBeenCalledExactlyOnceWith(
      '/users/6f1c2b4e-3d5a-4c8e-9b7f-1a2b3c4d5e6f',
    );
  });

  it.each([
    [TrackActionEnum.ADD_TO_LIBRARY, true],
    [TrackActionEnum.REMOVE_FROM_LIBRARY, false],
  ])('changes the library at once for %s', (action: TrackActionEnum, liked: boolean) => {
    service.run(track, action);

    expect(open).not.toHaveBeenCalled();
    expect(dispatch).toHaveBeenCalledExactlyOnceWith(
      OverviewPageActions.libraryToggled({ trackId: 42, liked: liked }),
    );
  });

  it('downloads the track', () => {
    service.run(track, TrackActionEnum.DOWNLOAD);

    expect(download).toHaveBeenCalledExactlyOnceWith(track);
  });

  it('asks for a report about the named track and thanks once it was sent', () => {
    service.run(track, TrackActionEnum.REPORT);

    expect(open).toHaveBeenCalledWith(
      ReportTrackModalComponent,
      expect.objectContaining({
        data: { trackId: 42, title: 'Midnight Dreams', artistName: 'Neon Lights' },
      }),
    );
    expect(dispatch).toHaveBeenCalledExactlyOnceWith(OverviewPageActions.trackReported());
  });

  it('thanks nobody when the report dialog is closed without sending', () => {
    open.mockReturnValue({ closed: of(false) });

    service.run(track, TrackActionEnum.REPORT);

    expect(dispatch).not.toHaveBeenCalled();
  });
});
