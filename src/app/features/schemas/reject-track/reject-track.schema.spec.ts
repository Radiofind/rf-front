import { describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import { rejectTrackFormSchema } from './reject-track.schema';
import { AuthValidationMessages } from '../../constants/auth-error-messages.constant';
import { SCHEDULE_CHANGE_COMMENT_MAX_LENGTH_MESSAGE } from '../../constants/my-uploads.constant';

import type { WritableSignal } from '@angular/core';
import type { FieldTree } from '@angular/forms/signals';
import type { IRejectTrackForm } from '../../models/moderation-view.model';

describe('rejectTrackFormSchema', () => {
  const buildForm = (reason: string, comment: string): FieldTree<IRejectTrackForm> => {
    const model: WritableSignal<IRejectTrackForm> = signal<IRejectTrackForm>({
      reason: reason,
      comment: comment,
    });

    return TestBed.runInInjectionContext(() =>
      form<IRejectTrackForm>(model, rejectTrackFormSchema),
    );
  };

  it('requires a reason', () => {
    const tree: FieldTree<IRejectTrackForm> = buildForm('', 'The chorus clips');

    expect(
      tree
        .reason()
        .errors()
        .map((error) => error.message),
    ).toEqual([AuthValidationMessages.REQUIRED]);
  });

  it('requires a comment for the artist', () => {
    const tree: FieldTree<IRejectTrackForm> = buildForm('AUDIO_QUALITY', '');

    expect(
      tree
        .comment()
        .errors()
        .map((error) => error.message),
    ).toEqual([AuthValidationMessages.REQUIRED]);
  });

  it('accepts a comment of exactly 500 characters', () => {
    const tree: FieldTree<IRejectTrackForm> = buildForm('AUDIO_QUALITY', 'a'.repeat(500));

    expect(tree().valid()).toBe(true);
  });

  it('refuses a comment longer than 500 characters', () => {
    const tree: FieldTree<IRejectTrackForm> = buildForm('AUDIO_QUALITY', 'a'.repeat(501));

    expect(
      tree
        .comment()
        .errors()
        .map((error) => error.message),
    ).toEqual([SCHEDULE_CHANGE_COMMENT_MAX_LENGTH_MESSAGE]);
  });
});
