import { describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import { artistInformationSchema } from './artist-information.schema';
import { AuthValidationMessages } from '../../constants/auth-error-messages.constant';
import { Constants } from '../../../core/constants/constants';

import type { FieldTree } from '@angular/forms/signals';
import type { IArtistInformationForm } from '../../models/onboarding.model';

describe('artistInformationSchema', () => {
  it('leaves every field optional', () => {
    const tree: FieldTree<IArtistInformationForm> = TestBed.runInInjectionContext(() =>
      form<IArtistInformationForm>(
        signal<IArtistInformationForm>({
          typeOfArtist: 'Artist',
          artistOrBandName: '',
          description: '',
        }),
        artistInformationSchema,
      ),
    );

    expect(tree().valid()).toBe(true);
  });

  it('accepts details with spaces and punctuation', () => {
    const tree: FieldTree<IArtistInformationForm> = TestBed.runInInjectionContext(() =>
      form<IArtistInformationForm>(
        signal<IArtistInformationForm>({
          typeOfArtist: 'Band',
          artistOrBandName: 'The Band (Live!)',
          description: 'Indie rock, since 2019.',
        }),
        artistInformationSchema,
      ),
    );

    expect(tree().valid()).toBe(true);
  });

  it.each([
    ['artistOrBandName', 'Артист', AuthValidationMessages.PATTERN_WITH_SPACES_AND_SYMBOLS],
    ['description', 'Описание', AuthValidationMessages.PATTERN_WITH_SPACES_AND_SYMBOLS],
    [
      'artistOrBandName',
      'a'.repeat(Constants.MAX_LENGTH_FORM_ARTIST_OR_BAND_NAME + 1),
      AuthValidationMessages.MAX_LENGTH,
    ],
    [
      'description',
      'a'.repeat(Constants.MAX_LENGTH_FORM_DESCRIPTION + 1),
      AuthValidationMessages.MAX_LENGTH_DESCRIPTION,
    ],
  ] as const)('rejects %s "%s"', (field, value, message) => {
    const tree: FieldTree<IArtistInformationForm> = TestBed.runInInjectionContext(() =>
      form<IArtistInformationForm>(
        signal<IArtistInformationForm>({
          typeOfArtist: 'Artist',
          artistOrBandName: '',
          description: '',
          [field]: value,
        }),
        artistInformationSchema,
      ),
    );

    expect(
      tree[field]()
        .errors()
        .map((error) => error.message),
    ).toContain(message);
  });
});
