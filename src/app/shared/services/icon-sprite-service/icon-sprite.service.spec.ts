import { afterEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import { IconSpriteService } from './icon-sprite.service';
import { LoaderService } from '../loader-service/loader.service';

describe('IconSpriteService', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('shows the global loader while the icon sprite is loading', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => undefined)),
    );
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'browser' }] });

    TestBed.inject(IconSpriteService).init();

    expect(TestBed.inject(LoaderService).isLoading()).toBe(true);
  });

  it('hides the global loader once the icon sprite is loaded', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response('<svg></svg>'))),
    );
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'browser' }] });

    TestBed.inject(IconSpriteService).init();
    await vi.waitFor(() => {
      expect(TestBed.inject(LoaderService).isLoading()).toBe(false);
    });
  });

  it('hides the global loader when the icon sprite fails to load', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new Error('network'))),
    );
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'browser' }] });

    TestBed.inject(IconSpriteService).init();
    await vi.waitFor(() => {
      expect(TestBed.inject(LoaderService).isLoading()).toBe(false);
    });
  });

  it('hides the global loader after ten seconds when the icon sprite hangs', async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => undefined)),
    );
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'browser' }] });

    TestBed.inject(IconSpriteService).init();
    await vi.advanceTimersByTimeAsync(10000);

    expect(TestBed.inject(LoaderService).isLoading()).toBe(false);
  });

  it('requests the versioned icon sprite', () => {
    const fetchSprite = vi.fn(() => new Promise(() => undefined));
    vi.stubGlobal('fetch', fetchSprite);
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'browser' }] });

    TestBed.inject(IconSpriteService).init();

    expect(fetchSprite).toHaveBeenCalledWith(
      expect.stringMatching(/^\/assets\/icons\/sprite\.svg\?v=\w+$/),
    );
  });

  it('leaves the global loader idle when rendering on the server', () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });

    TestBed.inject(IconSpriteService).init();

    expect(TestBed.inject(LoaderService).isLoading()).toBe(false);
  });
});
