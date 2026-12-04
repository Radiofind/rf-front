import { describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { DIALOG_DATA } from '@angular/cdk/dialog';
import { of, Subject, throwError } from 'rxjs';
import { PlaybackScheduleModalComponent } from './playback-schedule-modal.component';
import { TrackService } from '../../services/track-service/track.service';

import type { ComponentFixture } from '@angular/core/testing';
import type { IPlaybackSchedule } from '../../../core/models/track.model';

describe('PlaybackScheduleModalComponent', () => {
  const createFixture = async (
    schedule: IPlaybackSchedule,
  ): Promise<ComponentFixture<PlaybackScheduleModalComponent>> => {
    await TestBed.configureTestingModule({
      imports: [PlaybackScheduleModalComponent],
      providers: [
        { provide: DIALOG_DATA, useValue: { trackId: 42 } },
        { provide: TrackService, useValue: { getSchedule: () => of(schedule) } },
      ],
    }).compileComponents();
    const fixture: ComponentFixture<PlaybackScheduleModalComponent> = TestBed.createComponent(
      PlaybackScheduleModalComponent,
    );
    await fixture.whenStable();
    return fixture;
  };

  it('shows the slot length of the next airing', async () => {
    const fixture: ComponentFixture<PlaybackScheduleModalComponent> = await createFixture({
      airsAt: new Date(2026, 10, 11, 20, 0).toISOString(),
      durationSeconds: 214,
      pendingChange: null,
    });

    const element: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('.airing__time')?.textContent.trim()).toBe('Nov 11, 2026 • 20:00');
    expect(element.querySelector('.airing__duration')?.textContent.trim()).toBe(
      'Slot length: 3:34',
    );
    expect(element.querySelector('[role="status"]')).toBeNull();
  });

  it('mentions the change that is under review', async () => {
    const fixture: ComponentFixture<PlaybackScheduleModalComponent> = await createFixture({
      airsAt: new Date(2026, 10, 11, 20, 0).toISOString(),
      durationSeconds: 214,
      pendingChange: {
        preferredAt: new Date(2026, 10, 20, 18, 0).toISOString(),
        comment: null,
        requestedAt: '2026-11-10T09:00:00Z',
      },
    });

    expect(
      (fixture.nativeElement as HTMLElement).querySelector('[role="status"]')?.textContent.trim(),
    ).toBe('Your request to move it to Nov 20, 2026 • 18:00 is under review');
  });

  it('shows a spinner while it loads', async () => {
    await TestBed.configureTestingModule({
      imports: [PlaybackScheduleModalComponent],
      providers: [
        { provide: DIALOG_DATA, useValue: { trackId: 42 } },
        { provide: TrackService, useValue: { getSchedule: () => new Subject() } },
      ],
    }).compileComponents();
    const fixture: ComponentFixture<PlaybackScheduleModalComponent> = TestBed.createComponent(
      PlaybackScheduleModalComponent,
    );

    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).querySelector('app-spinner')).not.toBeNull();
  });

  it('loads again when the first attempt failed', async () => {
    const load: ReturnType<typeof vi.fn> = vi
      .fn()
      .mockReturnValueOnce(throwError(() => new Error('offline')))
      .mockReturnValue(
        of({ airsAt: '2026-11-11T20:00:00Z', durationSeconds: 214, pendingChange: null }),
      );
    await TestBed.configureTestingModule({
      imports: [PlaybackScheduleModalComponent],
      providers: [
        { provide: DIALOG_DATA, useValue: { trackId: 42 } },
        { provide: TrackService, useValue: { getSchedule: load } },
      ],
    }).compileComponents();
    const fixture: ComponentFixture<PlaybackScheduleModalComponent> = TestBed.createComponent(
      PlaybackScheduleModalComponent,
    );
    await fixture.whenStable();

    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('[role="alert"] button')!
      .click();
    await fixture.whenStable();

    expect(load).toHaveBeenCalledTimes(2);
    expect((fixture.nativeElement as HTMLElement).querySelector('.airing__time')).not.toBeNull();
  });
});
