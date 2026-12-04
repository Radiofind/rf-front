import { describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { of, Subject, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { SnackbarService } from '../../../shared/services/snackbar-service/snackbar.service';
import { MY_UPLOADS_MESSAGES } from '../../constants/my-uploads.constant';
import { ScheduleChangeModalComponent } from './schedule-change-modal.component';
import { TrackService } from '../../services/track-service/track.service';
import { DateFieldComponent } from '../../../shared/components/date-field/date-field.component';
import { SelectFieldComponent } from '../../../shared/components/select-field/select-field.component';

import type { ComponentFixture } from '@angular/core/testing';
import type { IPlaybackSchedule } from '../../../core/models/track.model';

describe('ScheduleChangeModalComponent', () => {
  const createFixture = async (
    schedule: IPlaybackSchedule,
    requestScheduleChange: ReturnType<typeof vi.fn> = vi.fn(),
    close: ReturnType<typeof vi.fn> = vi.fn(),
  ): Promise<ComponentFixture<ScheduleChangeModalComponent>> => {
    await TestBed.configureTestingModule({
      imports: [ScheduleChangeModalComponent],
      providers: [
        { provide: DIALOG_DATA, useValue: { trackId: 42 } },
        { provide: DialogRef, useValue: { close: close } },
        {
          provide: TrackService,
          useValue: {
            getSchedule: () => of(schedule),
            requestScheduleChange: requestScheduleChange,
          },
        },
      ],
    }).compileComponents();
    const fixture: ComponentFixture<ScheduleChangeModalComponent> = TestBed.createComponent(
      ScheduleChangeModalComponent,
    );
    await fixture.whenStable();
    return fixture;
  };

  it('asks for the preferred moment and sends it as a point in time', async () => {
    const requestScheduleChange = vi.fn().mockReturnValue(of({}));
    const close = vi.fn();
    const fixture: ComponentFixture<ScheduleChangeModalComponent> = await createFixture(
      { airsAt: '2026-11-11T20:00:00Z', durationSeconds: 214, pendingChange: null },
      requestScheduleChange,
      close,
    );
    const preferred: Date = new Date(2099, 0, 15);

    (
      fixture.debugElement.query(By.directive(DateFieldComponent))
        .componentInstance as DateFieldComponent
    ).value.set(preferred);
    (
      fixture.debugElement.query(By.directive(SelectFieldComponent))
        .componentInstance as SelectFieldComponent<string>
    ).value.set('18:00');
    await fixture.whenStable();
    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('button[type="submit"]')!
      .click();
    await fixture.whenStable();

    expect(requestScheduleChange).toHaveBeenCalledExactlyOnceWith(42, {
      preferredAt: new Date(2099, 0, 15, 18).toISOString(),
      comment: null,
    });
    expect(close).toHaveBeenCalledExactlyOnceWith(true);
  });

  it('does not offer a second request while one is under review', async () => {
    const fixture: ComponentFixture<ScheduleChangeModalComponent> = await createFixture({
      airsAt: '2026-11-11T20:00:00Z',
      durationSeconds: 214,
      pendingChange: {
        preferredAt: '2026-11-20T18:00:00Z',
        comment: null,
        requestedAt: '2026-11-10T09:00:00Z',
      },
    });

    expect((fixture.nativeElement as HTMLElement).querySelector('form')).toBeNull();
    expect((fixture.nativeElement as HTMLElement).querySelector('[role="status"]')).not.toBeNull();
  });

  it('shows a spinner while the schedule loads', async () => {
    await TestBed.configureTestingModule({
      imports: [ScheduleChangeModalComponent],
      providers: [
        { provide: DIALOG_DATA, useValue: { trackId: 42 } },
        { provide: DialogRef, useValue: { close: vi.fn() } },
        { provide: TrackService, useValue: { getSchedule: () => new Subject() } },
      ],
    }).compileComponents();
    const fixture: ComponentFixture<ScheduleChangeModalComponent> = TestBed.createComponent(
      ScheduleChangeModalComponent,
    );

    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).querySelector('app-spinner')).not.toBeNull();
  });

  it('loads the schedule again when the first attempt failed', async () => {
    const getSchedule: ReturnType<typeof vi.fn> = vi
      .fn()
      .mockReturnValueOnce(throwError(() => new Error('offline')))
      .mockReturnValue(
        of({ airsAt: '2026-11-11T20:00:00Z', durationSeconds: 214, pendingChange: null }),
      );
    await TestBed.configureTestingModule({
      imports: [ScheduleChangeModalComponent],
      providers: [
        { provide: DIALOG_DATA, useValue: { trackId: 42 } },
        { provide: DialogRef, useValue: { close: vi.fn() } },
        { provide: TrackService, useValue: { getSchedule: getSchedule } },
      ],
    }).compileComponents();
    const fixture: ComponentFixture<ScheduleChangeModalComponent> = TestBed.createComponent(
      ScheduleChangeModalComponent,
    );
    await fixture.whenStable();

    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('[role="alert"] button')!
      .click();
    await fixture.whenStable();

    expect(getSchedule).toHaveBeenCalledTimes(2);
    expect((fixture.nativeElement as HTMLElement).querySelector('form')).not.toBeNull();
  });

  it('closes without a request when cancelled', async () => {
    const close = vi.fn();
    const fixture: ComponentFixture<ScheduleChangeModalComponent> = await createFixture(
      { airsAt: '2026-11-11T20:00:00Z', durationSeconds: 214, pendingChange: null },
      vi.fn(),
      close,
    );

    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('.track-dialog__actions button')!
      .click();

    expect(close).toHaveBeenCalledExactlyOnceWith(false);
  });

  it('closes the notice about a pending change', async () => {
    const close = vi.fn();
    const fixture: ComponentFixture<ScheduleChangeModalComponent> = await createFixture(
      {
        airsAt: '2026-11-11T20:00:00Z',
        durationSeconds: 214,
        pendingChange: {
          preferredAt: '2026-11-20T18:00:00Z',
          comment: null,
          requestedAt: '2026-11-10T09:00:00Z',
        },
      },
      vi.fn(),
      close,
    );

    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('.track-dialog__actions button')!
      .click();

    expect(close).toHaveBeenCalledExactlyOnceWith(false);
  });

  it.each([
    [
      'another request is already under review',
      new HttpErrorResponse({ status: 409 }),
      MY_UPLOADS_MESSAGES.scheduleChangeAlreadyPending,
    ],
    ['the request fails', new HttpErrorResponse({ status: 500 }), MY_UPLOADS_MESSAGES.actionFailed],
  ])('stays open and explains when %s', async (_: string, failure: Error, message: string) => {
    const close = vi.fn();
    const fixture: ComponentFixture<ScheduleChangeModalComponent> = await createFixture(
      { airsAt: '2026-11-11T20:00:00Z', durationSeconds: 214, pendingChange: null },
      vi.fn().mockReturnValue(throwError(() => failure)),
      close,
    );
    const error = vi.spyOn(TestBed.inject(SnackbarService), 'error');
    (
      fixture.debugElement.query(By.directive(DateFieldComponent))
        .componentInstance as DateFieldComponent
    ).value.set(new Date(2099, 0, 15));
    (
      fixture.debugElement.query(By.directive(SelectFieldComponent))
        .componentInstance as SelectFieldComponent<string>
    ).value.set('18:00');
    await fixture.whenStable();

    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('button[type="submit"]')!
      .click();
    await fixture.whenStable();

    expect(error).toHaveBeenCalledExactlyOnceWith(message);
    expect(close).not.toHaveBeenCalled();
  });
});
