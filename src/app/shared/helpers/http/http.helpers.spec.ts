import { describe, expect, it } from 'vitest';
import { HttpErrorResponse } from '@angular/common/http';
import { isNotFound } from './http.helpers';

describe('isNotFound', () => {
  it('recognises a response saying the resource does not exist', () => {
    expect(isNotFound(new HttpErrorResponse({ status: 404 }))).toBe(true);
  });

  it.each([400, 409, 500])('does not treat a %i response as missing', (status: number) => {
    expect(isNotFound(new HttpErrorResponse({ status: status }))).toBe(false);
  });

  it('does not treat an error without a response as missing', () => {
    expect(isNotFound(new Error('offline'))).toBe(false);
  });
});
