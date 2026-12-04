import { describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import { provideRouter, Router } from '@angular/router';
import { provideMockStore } from '@ngrx/store/testing';
import { adminOnlyGuard, userOnlyGuard } from './role.guard';

import type { ActivatedRouteSnapshot, CanActivateFn, RouterStateSnapshot } from '@angular/router';

describe('role guards', () => {
  const adminToken: string =
    'eyJhbGciOiJub25lIn0.eyJleHAiOjQxMDI0NDQ4MDAsInJvbGUiOiJBRE1JTiJ9.signature';

  const userToken: string =
    'eyJhbGciOiJub25lIn0.eyJleHAiOjQxMDI0NDQ4MDAsInJvbGUiOiJVU0VSIn0.signature';

  const run = (
    guard: CanActivateFn,
    token: string | null,
    platform: string = 'browser',
  ): unknown => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideMockStore({ initialState: { auth: { token: token } } }),
        { provide: PLATFORM_ID, useValue: platform },
      ],
    });

    return TestBed.runInInjectionContext(() =>
      guard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
  };

  it('lets a moderator into the moderation pages', () => {
    expect(run(adminOnlyGuard, adminToken)).toBe(true);
  });

  it('shows a regular user the not found page instead of a moderation page', () => {
    const result: unknown = run(adminOnlyGuard, userToken);

    expect(TestBed.inject(Router).serializeUrl(result as never)).toBe('/not-found');
  });

  it('shows a moderator the not found page instead of an artist page', () => {
    const result: unknown = run(userOnlyGuard, adminToken);

    expect(TestBed.inject(Router).serializeUrl(result as never)).toBe('/not-found');
  });

  it('lets a regular user into the artist pages', () => {
    expect(run(userOnlyGuard, userToken)).toBe(true);
  });

  it('leaves the decision to the browser when rendering on the server, where the session is unknown', () => {
    expect(run(adminOnlyGuard, null, 'server')).toBe(true);
  });
});
