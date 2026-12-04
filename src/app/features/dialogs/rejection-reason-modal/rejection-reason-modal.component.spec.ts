import { describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { DIALOG_DATA } from '@angular/cdk/dialog';
import { of, throwError, Subject } from 'rxjs';
import { RejectionReasonModalComponent } from './rejection-reason-modal.component';
import { TrackService } from '../../services/track-service/track.service';
import { RejectionReasonEnum } from '../../../core/enums/rejection-reason.enum';

import type { ComponentFixture } from '@angular/core/testing';
import type { Observable } from 'rxjs';
import type { IRejectionReason } from '../../../core/models/track.model';

describe('RejectionReasonModalComponent', () => {
  const createFixture = async (
    reason: Observable<IRejectionReason>,
  ): Promise<ComponentFixture<RejectionReasonModalComponent>> => {
    await TestBed.configureTestingModule({
      imports: [RejectionReasonModalComponent],
      providers: [
        { provide: DIALOG_DATA, useValue: { trackId: 42 } },
        { provide: TrackService, useValue: { getRejectionReason: () => reason } },
      ],
    }).compileComponents();
    const fixture: ComponentFixture<RejectionReasonModalComponent> = TestBed.createComponent(
      RejectionReasonModalComponent,
    );
    await fixture.whenStable();
    return fixture;
  };

  it('shows the reason the moderator chose and their explanation', async () => {
    const fixture: ComponentFixture<RejectionReasonModalComponent> = await createFixture(
      of({
        reason: RejectionReasonEnum.AUDIO_QUALITY,
        details: 'Clipping in the chorus',
        reviewedAt: '2026-11-10T09:00:00Z',
      }),
    );
    const element: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('.rejection__summary')?.textContent.trim()).toBe(
      'Audio quality below broadcast standard',
    );
    expect(element.querySelector('.rejection__details')?.textContent.trim()).toBe(
      'Clipping in the chorus',
    );
  });

  it('offers to retry when the reason cannot be loaded', async () => {
    const fixture: ComponentFixture<RejectionReasonModalComponent> = await createFixture(
      throwError(() => new Error('offline')),
    );

    expect(
      (fixture.nativeElement as HTMLElement).querySelector('[role="alert"]')?.textContent,
    ).toContain('We could not load this information');
  });

  it('shows a spinner while the reason loads', async () => {
    await TestBed.configureTestingModule({
      imports: [RejectionReasonModalComponent],
      providers: [
        { provide: DIALOG_DATA, useValue: { trackId: 42 } },
        {
          provide: TrackService,
          useValue: { getRejectionReason: () => new Subject<IRejectionReason>() },
        },
      ],
    }).compileComponents();
    const fixture: ComponentFixture<RejectionReasonModalComponent> = TestBed.createComponent(
      RejectionReasonModalComponent,
    );

    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).querySelector('app-spinner')).not.toBeNull();
  });

  it('loads the reason again on retry', async () => {
    const load: ReturnType<typeof vi.fn> = vi
      .fn()
      .mockReturnValueOnce(throwError(() => new Error('offline')))
      .mockReturnValue(
        of({
          reason: RejectionReasonEnum.DUPLICATE,
          details: 'Same as your last upload',
          reviewedAt: '2026-11-10T09:00:00Z',
        }),
      );
    await TestBed.configureTestingModule({
      imports: [RejectionReasonModalComponent],
      providers: [
        { provide: DIALOG_DATA, useValue: { trackId: 42 } },
        { provide: TrackService, useValue: { getRejectionReason: load } },
      ],
    }).compileComponents();
    const fixture: ComponentFixture<RejectionReasonModalComponent> = TestBed.createComponent(
      RejectionReasonModalComponent,
    );
    await fixture.whenStable();

    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('[role="alert"] button')!
      .click();
    await fixture.whenStable();

    expect(load).toHaveBeenCalledTimes(2);
    expect(
      (fixture.nativeElement as HTMLElement)
        .querySelector('.rejection__details')
        ?.textContent.trim(),
    ).toBe('Same as your last upload');
  });
});
