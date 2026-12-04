import { describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { RejectTrackModalComponent } from './reject-track-modal.component';
import { By } from '@angular/platform-browser';
import { RejectionReasonEnum } from '../../../core/enums/rejection-reason.enum';
import { SelectFieldComponent } from '../../../shared/components/select-field/select-field.component';

import type { ComponentFixture } from '@angular/core/testing';
import type { IRejectTrackDialogData } from '../../models/moderation-view.model';

describe('RejectTrackModalComponent', () => {
  const createFixture = async (
    comment: string,
    isTakedown: boolean = false,
  ): Promise<{
    fixture: ComponentFixture<RejectTrackModalComponent>;
    close: ReturnType<typeof vi.fn>;
  }> => {
    const close: ReturnType<typeof vi.fn> = vi.fn();
    const data: IRejectTrackDialogData = {
      title: 'Midnight Echo',
      artistName: 'Nova Lane',
      comment: comment,
      isTakedown: isTakedown,
    };
    await TestBed.configureTestingModule({
      imports: [RejectTrackModalComponent],
      providers: [
        { provide: DIALOG_DATA, useValue: data },
        { provide: DialogRef, useValue: { close: close } },
      ],
    }).compileComponents();
    const fixture: ComponentFixture<RejectTrackModalComponent> =
      TestBed.createComponent(RejectTrackModalComponent);
    await fixture.whenStable();
    return { fixture: fixture, close: close };
  };

  const submitButton = (fixture: ComponentFixture<RejectTrackModalComponent>): HTMLButtonElement =>
    (fixture.nativeElement as HTMLElement).querySelector('button[type="submit"]')!;

  it('cannot be confirmed without a reason even when the comment is written', async () => {
    const { fixture } = await createFixture('Clipping in the chorus');

    expect(submitButton(fixture).disabled).toBe(true);
  });

  it('starts with the comment the moderator already wrote in the review', async () => {
    const { fixture } = await createFixture('Clipping in the chorus');

    expect((fixture.nativeElement as HTMLElement).querySelector('textarea')?.value).toBe(
      'Clipping in the chorus',
    );
  });

  it('returns the reason and the trimmed comment', async () => {
    const { fixture, close } = await createFixture('  Clipping in the chorus  ');
    (
      fixture.debugElement.query(By.directive(SelectFieldComponent))
        .componentInstance as SelectFieldComponent<string>
    ).value.set(RejectionReasonEnum.AUDIO_QUALITY);
    await fixture.whenStable();

    submitButton(fixture).click();
    await fixture.whenStable();

    expect(close).toHaveBeenCalledWith({
      reason: RejectionReasonEnum.AUDIO_QUALITY,
      comment: 'Clipping in the chorus',
    });
  });

  it('closes without a decision when cancelled', async () => {
    const { fixture, close } = await createFixture('');

    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('.track-dialog__actions button')!
      .click();

    expect(close).toHaveBeenCalledWith();
  });

  it('explains that a published track leaves the catalogue at once', async () => {
    const { fixture } = await createFixture('', true);
    const element: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('.track-dialog__note')?.textContent).toContain(
      'leaves the public catalogue at once',
    );
    expect(element.querySelector('button[type="submit"]')?.textContent.trim()).toBe('Unpublish');
  });

  it('asks the artist for changes when a track in review is rejected', async () => {
    const { fixture } = await createFixture('');
    const element: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('.track-dialog__note')?.textContent).toContain('can resubmit');
    expect(element.querySelector('button[type="submit"]')?.textContent.trim()).toBe('Reject');
  });
});
