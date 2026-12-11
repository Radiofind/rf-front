import { describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Store } from '@ngrx/store';
import { of, Subject, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { SnackbarService } from '../../../shared/services/snackbar-service/snackbar.service';
import { MY_UPLOADS_MESSAGES } from '../../constants/my-uploads.constant';
import { UPLOAD_TRACK_MESSAGES } from '../../constants/upload-track.constant';
import { TrackDetailsModalComponent } from './track-details-modal.component';
import { TrackService } from '../../services/track-service/track.service';
import { TrackStatusEnum } from '../../../core/enums/track-status.enum';
import { TrackAvailabilityActions } from '../../../store/track-availability/track-availability.actions';

import { TrackDetailsSourceEnum } from '../../enums/track-details-source.enum';

import type { ComponentFixture } from '@angular/core/testing';
import type { ITrackDetails } from '../../../core/models/track.model';

describe('TrackDetailsModalComponent', () => {
  const details: ITrackDetails = {
    id: 42,
    title: 'Midnight Dreams',
    artistName: 'Neon Lights',
    uploadedBy: 'Ada Lovelace',
    genres: ['AMBIENT'],
    description: null,
    status: TrackStatusEnum.REJECTED,
    durationSeconds: 214,
    audioFormat: 'WAV',
    audioSizeBytes: 4404019,
    coverUrl: null,
    createdAt: '2025-04-28T14:32:00Z',
    updatedAt: '2025-04-29T10:00:00Z',
  };

  const createFixture = async (
    isEditing: boolean,
    edit: ReturnType<typeof vi.fn> = vi.fn(),
    close: ReturnType<typeof vi.fn> = vi.fn(),
    source: TrackDetailsSourceEnum = TrackDetailsSourceEnum.OWN,
    ownDetails: ReturnType<typeof vi.fn> = vi.fn().mockReturnValue(of(details)),
  ): Promise<ComponentFixture<TrackDetailsModalComponent>> => {
    await TestBed.configureTestingModule({
      imports: [TrackDetailsModalComponent],
      providers: [
        {
          provide: DIALOG_DATA,
          useValue: { trackId: 42, isEditing: isEditing, source: source },
        },
        { provide: DialogRef, useValue: { close: close } },
        {
          provide: TrackService,
          useValue: {
            getDetails: ownDetails,
            getLibraryDetails: () => of({ ...details, uploadedBy: null }),
            getListenerDetails: () => of({ ...details, title: 'Playing Now', uploadedBy: null }),
            edit: edit,
          },
        },
        { provide: Store, useValue: { dispatch: vi.fn() } },
      ],
    }).compileComponents();
    const fixture: ComponentFixture<TrackDetailsModalComponent> = TestBed.createComponent(
      TrackDetailsModalComponent,
    );
    await fixture.whenStable();
    return fixture;
  };

  const element = (fixture: ComponentFixture<TrackDetailsModalComponent>): HTMLElement =>
    fixture.nativeElement as HTMLElement;

  it('shows who uploaded the track, its status and its audio file', async () => {
    const fixture: ComponentFixture<TrackDetailsModalComponent> = await createFixture(false);

    const values: string[] = Array.from(
      element(fixture).querySelectorAll('.track-dialog__value'),
      (value: Element) => value.textContent.trim(),
    );

    expect(element(fixture).querySelector('.details__status')?.textContent.trim()).toBe('Rejected');
    expect(values).toContain('Ada Lovelace');
    expect(values).toContain('WAV · 4.2 MB');
    expect(values).toContain('No description');
  });

  it('shows a library track without its status and without the uploader', async () => {
    const fixture: ComponentFixture<TrackDetailsModalComponent> = await createFixture(
      false,
      vi.fn(),
      vi.fn(),
      TrackDetailsSourceEnum.LIBRARY,
    );

    const terms: string[] = Array.from(
      element(fixture).querySelectorAll('.track-dialog__term'),
      (term: Element) => term.textContent.trim(),
    );

    expect(element(fixture).querySelector('.details__status')).toBeNull();
    expect(terms).not.toContain('Uploaded by');
    expect(element(fixture).querySelector('.details__artist')?.textContent.trim()).toBe(
      'Neon Lights',
    );
  });

  it('shows the track playing in the player without its status', async () => {
    const fixture: ComponentFixture<TrackDetailsModalComponent> = await createFixture(
      false,
      vi.fn(),
      vi.fn(),
      TrackDetailsSourceEnum.LISTENER,
    );

    expect(element(fixture).querySelector('.details__title')?.textContent.trim()).toBe(
      'Playing Now',
    );
    expect(element(fixture).querySelector('.details__status')).toBeNull();
  });

  it('saves the changed title and closes as saved', async () => {
    const edit = vi.fn().mockReturnValue(of(details));
    const close = vi.fn();
    const fixture: ComponentFixture<TrackDetailsModalComponent> = await createFixture(
      true,
      edit,
      close,
    );
    const title: HTMLInputElement = element(fixture).querySelector<HTMLInputElement>(
      'input[placeholder="Enter track title..."]',
    )!;

    title.value = '  Midnight Dreams (Remaster)  ';
    title.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    element(fixture).querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await fixture.whenStable();

    expect(edit).toHaveBeenCalledExactlyOnceWith(42, {
      title: 'Midnight Dreams (Remaster)',
      genres: ['AMBIENT'],
      description: null,
      cover: null,
      removeCover: false,
    });
    expect(close).toHaveBeenCalledExactlyOnceWith(true);
  });

  it('keeps saving disabled until something changes', async () => {
    const fixture: ComponentFixture<TrackDetailsModalComponent> = await createFixture(true);

    expect(
      element(fixture).querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled,
    ).toBe(true);
  });

  it('closes without saving', async () => {
    const close: ReturnType<typeof vi.fn> = vi.fn();
    const fixture: ComponentFixture<TrackDetailsModalComponent> = await createFixture(
      false,
      vi.fn(),
      close,
    );

    fixture.componentInstance.onClose();

    expect(close).toHaveBeenCalledExactlyOnceWith(false);
  });

  it('shows a spinner while the track loads', async () => {
    await TestBed.configureTestingModule({
      imports: [TrackDetailsModalComponent],
      providers: [
        {
          provide: DIALOG_DATA,
          useValue: { trackId: 42, isEditing: true, source: TrackDetailsSourceEnum.OWN },
        },
        { provide: DialogRef, useValue: { close: vi.fn() } },
        { provide: TrackService, useValue: { getDetails: () => new Subject() } },
        { provide: Store, useValue: { dispatch: vi.fn() } },
      ],
    }).compileComponents();
    const fixture: ComponentFixture<TrackDetailsModalComponent> = TestBed.createComponent(
      TrackDetailsModalComponent,
    );

    fixture.detectChanges();

    expect(element(fixture).querySelector('app-spinner')).not.toBeNull();
  });

  it('closes and announces that a track taken down meanwhile is no longer available', async () => {
    const close = vi.fn();
    const dispatch = vi.fn();
    await TestBed.configureTestingModule({
      imports: [TrackDetailsModalComponent],
      providers: [
        {
          provide: DIALOG_DATA,
          useValue: { trackId: 42, isEditing: false, source: TrackDetailsSourceEnum.LIBRARY },
        },
        { provide: DialogRef, useValue: { close: close } },
        {
          provide: TrackService,
          useValue: {
            getLibraryDetails: () => throwError(() => new HttpErrorResponse({ status: 404 })),
          },
        },
        { provide: Store, useValue: { dispatch: dispatch } },
      ],
    }).compileComponents();
    const fixture: ComponentFixture<TrackDetailsModalComponent> = TestBed.createComponent(
      TrackDetailsModalComponent,
    );

    await fixture.whenStable();

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(TrackAvailabilityActions.trackUnavailable());
    expect(close).toHaveBeenCalledExactlyOnceWith(false);
  });

  it('loads the track again when the first attempt failed', async () => {
    const ownDetails: ReturnType<typeof vi.fn> = vi
      .fn()
      .mockReturnValueOnce(throwError(() => new Error('offline')))
      .mockReturnValue(of(details));
    const fixture: ComponentFixture<TrackDetailsModalComponent> = await createFixture(
      false,
      vi.fn(),
      vi.fn(),
      TrackDetailsSourceEnum.OWN,
      ownDetails,
    );

    element(fixture).querySelector<HTMLButtonElement>('[role="alert"] button')!.click();
    await fixture.whenStable();

    expect(ownDetails).toHaveBeenCalledTimes(2);
    expect(element(fixture).querySelector('.details__title')?.textContent.trim()).toBe(
      'Midnight Dreams',
    );
  });

  it('shows the cover and an unknown genre as it is', async () => {
    const fixture: ComponentFixture<TrackDetailsModalComponent> = await createFixture(
      false,
      vi.fn(),
      vi.fn(),
      TrackDetailsSourceEnum.OWN,
      vi
        .fn()
        .mockReturnValue(
          of({ ...details, coverUrl: '/api/tracks/42/cover', genres: ['NOT_A_REAL_GENRE'] }),
        ),
    );

    expect(element(fixture).querySelector('img.details__cover')?.getAttribute('src')).toBe(
      '/api/tracks/42/cover',
    );
    expect(element(fixture).querySelector('.details__genre')?.textContent.trim()).toBe(
      'NOT_A_REAL_GENRE',
    );
  });

  it('removes the current cover when asked to', async () => {
    const edit = vi.fn().mockReturnValue(of(details));
    const fixture: ComponentFixture<TrackDetailsModalComponent> = await createFixture(
      true,
      edit,
      vi.fn(),
      TrackDetailsSourceEnum.OWN,
      vi.fn().mockReturnValue(of({ ...details, coverUrl: '/api/tracks/42/cover' })),
    );

    element(fixture).querySelector<HTMLInputElement>('input[type="checkbox"]')!.click();
    await fixture.whenStable();
    element(fixture).querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await fixture.whenStable();

    expect(edit).toHaveBeenCalledExactlyOnceWith(
      42,
      expect.objectContaining({ removeCover: true, cover: null }),
    );
  });

  it('closes the editor without saving', async () => {
    const close: ReturnType<typeof vi.fn> = vi.fn();
    const fixture: ComponentFixture<TrackDetailsModalComponent> = await createFixture(
      true,
      vi.fn(),
      close,
    );

    element(fixture).querySelector<HTMLButtonElement>('.details__footer button')!.click();

    expect(close).toHaveBeenCalledExactlyOnceWith(false);
  });

  it.each([
    ['too large', new HttpErrorResponse({ status: 413 }), UPLOAD_TRACK_MESSAGES.tooLarge],
    [
      'in an unsupported format',
      new HttpErrorResponse({ status: 415 }),
      UPLOAD_TRACK_MESSAGES.unsupportedFormat,
    ],
    [
      'refused for another reason',
      new HttpErrorResponse({ status: 500 }),
      MY_UPLOADS_MESSAGES.actionFailed,
    ],
    ['not sent at all', new Error('offline'), MY_UPLOADS_MESSAGES.actionFailed],
  ])(
    'stays open and explains a change that is %s',
    async (_: string, failure: Error, message: string) => {
      const edit = vi.fn().mockReturnValue(throwError(() => failure));
      const close: ReturnType<typeof vi.fn> = vi.fn();
      const fixture: ComponentFixture<TrackDetailsModalComponent> = await createFixture(
        true,
        edit,
        close,
      );
      const error = vi.spyOn(TestBed.inject(SnackbarService), 'error');
      const title: HTMLInputElement = element(fixture).querySelector(
        'input[placeholder="Enter track title..."]',
      )!;
      title.value = 'Midnight Dreams (Remaster)';
      title.dispatchEvent(new Event('input'));
      await fixture.whenStable();

      element(fixture).querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
      await fixture.whenStable();

      expect(error).toHaveBeenCalledExactlyOnceWith(message);
      expect(close).not.toHaveBeenCalled();
    },
  );
});
