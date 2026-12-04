import { describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Subject } from 'rxjs';
import { TrackReviewPanelComponent } from './track-review-panel.component';
import { ModalService } from '../../../../shared/services/modal-service/modal.service';
import { RejectTrackModalComponent } from '../../../dialogs/reject-track-modal/reject-track-modal.component';
import { TrackStatusEnum } from '../../../../core/enums/track-status.enum';
import { RejectionReasonEnum } from '../../../../core/enums/rejection-reason.enum';
import { ReviewFlagTypeEnum } from '../../../../core/enums/review-flag-type.enum';
import { ReviewDecisionEnum } from '../../../../core/enums/review-decision.enum';

import type { ComponentFixture } from '@angular/core/testing';
import type { IModerationTrackDetails } from '../../../../core/models/moderation.model';
import type { IRejectionDecision } from '../../../models/moderation-view.model';

describe('TrackReviewPanelComponent', () => {
  const details: IModerationTrackDetails = {
    id: 42,
    title: 'Midnight Echo',
    artistName: 'Nova Lane',
    uploaderName: 'Nova Lane',
    uploaderPublicId: '6f1c2b4e-3d5a-4c8e-9b7f-1a2b3c4d5e6f',
    genres: ['SYNTHWAVE'],
    description: null,
    status: TrackStatusEnum.PENDING_REVIEW,
    durationSeconds: 222,
    audioFormat: 'MP3',
    audioSizeBytes: 8_400_000,
    coverUrl: null,
    audioUrl: '/api/tracks/42/audio?token=signed',
    createdAt: '2026-11-16T10:24:00Z',
    updatedAt: '2026-11-16T10:24:00Z',
    openReports: 0,
    flags: [],
    latestReview: null,
  };

  const createFixture = async (
    track: IModerationTrackDetails,
    closed: Subject<IRejectionDecision | undefined> = new Subject(),
  ): Promise<{
    fixture: ComponentFixture<TrackReviewPanelComponent>;
    open: ReturnType<typeof vi.fn>;
  }> => {
    const open: ReturnType<typeof vi.fn> = vi.fn().mockReturnValue({ closed: closed });
    await TestBed.configureTestingModule({
      imports: [TrackReviewPanelComponent],
      providers: [provideRouter([]), { provide: ModalService, useValue: { open: open } }],
    }).compileComponents();
    const fixture: ComponentFixture<TrackReviewPanelComponent> =
      TestBed.createComponent(TrackReviewPanelComponent);
    fixture.componentRef.setInput('details', track);
    await fixture.whenStable();
    return { fixture: fixture, open: open };
  };

  const buttonTexts = (fixture: ComponentFixture<TrackReviewPanelComponent>): string[] =>
    Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.review__actions button'),
    ).map((button: Element) => button.textContent.trim());

  it('offers to approve or reject a track waiting for review', async () => {
    const { fixture } = await createFixture(details);

    expect(buttonTexts(fixture)).toEqual(['Approve', 'Reject']);
  });

  it('offers only to unpublish a published track', async () => {
    const { fixture } = await createFixture({ ...details, status: TrackStatusEnum.APPROVED });

    expect(buttonTexts(fixture)).toEqual(['Unpublish']);
  });

  it('waits for the artist instead of offering a decision on a track that needs changes', async () => {
    const { fixture } = await createFixture({ ...details, status: TrackStatusEnum.REJECTED });

    expect(buttonTexts(fixture)).toEqual([]);
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('.review__note')?.textContent,
    ).toContain('The artist was asked for changes');
  });

  it('approves with the trimmed moderator comment', async () => {
    const { fixture } = await createFixture(details);
    const approved: Mock<(comment: string | null) => void> = vi.fn();
    fixture.componentInstance.approved.subscribe(approved);
    const textarea: HTMLTextAreaElement = (fixture.nativeElement as HTMLElement).querySelector(
      'textarea',
    )!;
    textarea.value = '  Great mix  ';
    textarea.dispatchEvent(new Event('input'));

    fixture.componentInstance.onApprove();

    expect(approved).toHaveBeenCalledWith('Great mix');
  });

  it('approves without a comment when none was written', async () => {
    const { fixture } = await createFixture(details);
    const approved: Mock<(comment: string | null) => void> = vi.fn();
    fixture.componentInstance.approved.subscribe(approved);

    fixture.componentInstance.onApprove();

    expect(approved).toHaveBeenCalledWith(null);
  });

  it('passes on the reason chosen in the rejection dialog', async () => {
    const closed = new Subject<IRejectionDecision | undefined>();
    const { fixture } = await createFixture(details, closed);
    const rejected: Mock<(decision: IRejectionDecision) => void> = vi.fn();
    fixture.componentInstance.rejected.subscribe(rejected);

    fixture.componentInstance.onReject();
    closed.next({ reason: RejectionReasonEnum.DUPLICATE, comment: 'Same as your last upload' });

    expect(rejected).toHaveBeenCalledWith({
      reason: RejectionReasonEnum.DUPLICATE,
      comment: 'Same as your last upload',
    });
  });

  it('rejects nothing when the rejection dialog is cancelled', async () => {
    const closed = new Subject<IRejectionDecision | undefined>();
    const { fixture } = await createFixture(details, closed);
    const rejected: Mock<(decision: IRejectionDecision) => void> = vi.fn();
    fixture.componentInstance.rejected.subscribe(rejected);

    fixture.componentInstance.onReject();
    closed.next(undefined);

    expect(rejected).not.toHaveBeenCalled();
  });

  it('warns about a possible duplicate', async () => {
    const { fixture } = await createFixture({
      ...details,
      flags: [
        {
          type: ReviewFlagTypeEnum.MATCHES_OTHER_USERS_TRACK,
          matchedTrackId: 7,
          matchedTrackTitle: 'Neon Pulse',
          matchedArtistName: 'Kairo',
          similarity: 0.87,
        },
      ],
    });

    expect(
      (fixture.nativeElement as HTMLElement).querySelector('.review__flags')?.textContent,
    ).toContain('Sounds like "Neon Pulse" by Kairo (87%)');
  });

  it('shows the latest decision with its reason, comment and moderator', async () => {
    const { fixture } = await createFixture({
      ...details,
      status: TrackStatusEnum.REJECTED,
      latestReview: {
        decision: ReviewDecisionEnum.REJECTED,
        reason: RejectionReasonEnum.COPYRIGHT,
        comment: 'Sample not cleared',
        reviewerName: 'Grace Hopper',
        reviewedAt: '2026-12-01T09:00:00Z',
      },
    });
    const history: HTMLElement = (fixture.nativeElement as HTMLElement).querySelector(
      '.review__history',
    )!;

    expect(history.textContent).toContain('Changes requested');
    expect(history.textContent).toContain('Copyright concerns');
    expect(history.querySelector('.review__text--quote')?.textContent.trim()).toBe(
      'Sample not cleared',
    );
    expect(history.querySelector('.review__meta')?.textContent).toContain('Grace Hopper');
  });

  it('names a former moderator when the reviewer account is gone', async () => {
    const { fixture } = await createFixture({
      ...details,
      status: TrackStatusEnum.APPROVED,
      latestReview: {
        decision: ReviewDecisionEnum.APPROVED,
        reason: null,
        comment: null,
        reviewerName: null,
        reviewedAt: '2026-12-01T09:00:00Z',
      },
    });

    expect(
      (fixture.nativeElement as HTMLElement).querySelector('.review__meta')?.textContent,
    ).toContain('Former moderator');
  });

  it('links to the reports when the track has open ones', async () => {
    const { fixture } = await createFixture({
      ...details,
      status: TrackStatusEnum.APPROVED,
      openReports: 2,
    });

    const link: HTMLAnchorElement = (fixture.nativeElement as HTMLElement).querySelector(
      'a.review__alert',
    )!;

    expect(link.getAttribute('href')).toBe('/moderation-reports');
    expect(link.textContent).toContain('2');
  });

  it('opens no rejection dialog while the details are still loading', async () => {
    const { fixture, open } = await createFixture(details);
    fixture.componentRef.setInput('details', null);

    fixture.componentInstance.onReject();

    expect(open).not.toHaveBeenCalled();
  });

  it('shows the cover, the description and an unknown genre as it is', async () => {
    const { fixture } = await createFixture({
      ...details,
      coverUrl: '/api/tracks/42/cover',
      description: 'Recorded at night',
      genres: ['NOT_A_REAL_GENRE'],
    });
    const element: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('img.review__image')?.getAttribute('src')).toBe(
      '/api/tracks/42/cover',
    );
    expect(element.querySelector('.review__section .review__text')?.textContent.trim()).toBe(
      'Recorded at night',
    );
    expect(element.querySelector('.review__genre')?.textContent.trim()).toBe('NOT_A_REAL_GENRE');
  });

  it('approves when the approve button is pressed', async () => {
    const { fixture } = await createFixture(details);
    const approved: Mock<(comment: string | null) => void> = vi.fn();
    fixture.componentInstance.approved.subscribe(approved);

    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('.review__actions button')!
      .click();

    expect(approved).toHaveBeenCalledExactlyOnceWith(null);
  });

  it('opens the rejection dialog when the reject button is pressed', async () => {
    const { fixture, open } = await createFixture(details);

    (fixture.nativeElement as HTMLElement)
      .querySelectorAll<HTMLButtonElement>('.review__actions button')[1]!
      .click();

    expect(open).toHaveBeenCalledExactlyOnceWith(
      RejectTrackModalComponent,
      expect.objectContaining({
        title: 'moderation.actions.reject',
        data: { title: 'Midnight Echo', artistName: 'Nova Lane', comment: '', isTakedown: false },
      }),
    );
  });

  it('asks to unpublish a published track in the rejection dialog', async () => {
    const { fixture, open } = await createFixture({ ...details, status: TrackStatusEnum.APPROVED });

    fixture.componentInstance.onReject();

    expect(open).toHaveBeenCalledExactlyOnceWith(
      RejectTrackModalComponent,
      expect.objectContaining({
        title: 'moderation.actions.unpublish',
        data: expect.objectContaining({ isTakedown: true }),
      }),
    );
  });

  it('offers to load the track again when its details failed', async () => {
    const { fixture } = await createFixture(details);
    fixture.componentRef.setInput('details', null);
    fixture.componentRef.setInput('hasFailed', true);
    await fixture.whenStable();
    const retried: Mock<() => void> = vi.fn();
    fixture.componentInstance.retried.subscribe(retried);

    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('[role="alert"] button')!
      .click();

    expect(retried).toHaveBeenCalledTimes(1);
  });

  it('shows a spinner while the details load', async () => {
    const { fixture } = await createFixture(details);
    fixture.componentRef.setInput('details', null);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).querySelector('app-spinner')).not.toBeNull();
  });

  it('closes the review', async () => {
    const { fixture } = await createFixture(details);
    const closed: Mock<() => void> = vi.fn();
    fixture.componentInstance.closed.subscribe(closed);

    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('.review__close')!
      .click();

    expect(closed).toHaveBeenCalledTimes(1);
  });
});
