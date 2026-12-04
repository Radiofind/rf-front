import { afterEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ReviewAudioComponent } from './review-audio.component';

import type { ComponentFixture } from '@angular/core/testing';

describe('ReviewAudioComponent', () => {
  const createFixture = async (
    durationSeconds: number | null,
  ): Promise<ComponentFixture<ReviewAudioComponent>> => {
    await TestBed.configureTestingModule({ imports: [ReviewAudioComponent] }).compileComponents();
    const fixture: ComponentFixture<ReviewAudioComponent> =
      TestBed.createComponent(ReviewAudioComponent);
    fixture.componentRef.setInput('audioUrl', '/api/tracks/42/audio?token=signed');
    fixture.componentRef.setInput('trackTitle', 'Midnight Echo');
    fixture.componentRef.setInput('durationSeconds', durationSeconds);
    await fixture.whenStable();

    return fixture;
  };

  const element = (fixture: ComponentFixture<ReviewAudioComponent>): HTMLElement =>
    fixture.nativeElement as HTMLElement;

  const audio = (fixture: ComponentFixture<ReviewAudioComponent>): HTMLAudioElement =>
    element(fixture).querySelector('audio')!;

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('streams the signed audio link of the track', async () => {
    const fixture: ComponentFixture<ReviewAudioComponent> = await createFixture(222);

    expect(audio(fixture).getAttribute('src')).toBe('/api/tracks/42/audio?token=signed');
  });

  it('shows the known length before the audio has loaded', async () => {
    const fixture: ComponentFixture<ReviewAudioComponent> = await createFixture(222);

    expect(element(fixture).querySelector('.review-audio__time')?.textContent.trim()).toBe(
      '0:00 / 3:42',
    );
  });

  it('prefers the length the audio file reports once it has loaded', async () => {
    const fixture: ComponentFixture<ReviewAudioComponent> = await createFixture(222);
    Object.defineProperty(audio(fixture), 'duration', { value: 230 });

    audio(fixture).dispatchEvent(new Event('loadedmetadata'));
    await fixture.whenStable();

    expect(element(fixture).querySelector('.review-audio__time')?.textContent.trim()).toBe(
      '0:00 / 3:50',
    );
  });

  it('keeps the known length when the file reports none', async () => {
    const fixture: ComponentFixture<ReviewAudioComponent> = await createFixture(222);
    Object.defineProperty(audio(fixture), 'duration', { value: Number.NaN });

    audio(fixture).dispatchEvent(new Event('loadedmetadata'));
    await fixture.whenStable();

    expect(element(fixture).querySelector('.review-audio__time')?.textContent.trim()).toBe(
      '0:00 / 3:42',
    );
  });

  it('shows a zero length when neither the track nor the file knows it', async () => {
    const fixture: ComponentFixture<ReviewAudioComponent> = await createFixture(null);

    expect(element(fixture).querySelector('.review-audio__time')?.textContent.trim()).toBe(
      '0:00 / 0:00',
    );
  });

  it('follows the playback position', async () => {
    const fixture: ComponentFixture<ReviewAudioComponent> = await createFixture(222);
    audio(fixture).currentTime = 84;

    audio(fixture).dispatchEvent(new Event('timeupdate'));
    await fixture.whenStable();

    expect(element(fixture).querySelector('.review-audio__time')?.textContent.trim()).toBe(
      '1:24 / 3:42',
    );
  });

  it('starts paused audio', async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    const fixture: ComponentFixture<ReviewAudioComponent> = await createFixture(222);

    element(fixture).querySelector<HTMLButtonElement>('.review-audio__toggle')!.click();

    expect(play).toHaveBeenCalledTimes(1);
  });

  it('pauses audio that is playing', async () => {
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);
    const fixture: ComponentFixture<ReviewAudioComponent> = await createFixture(222);
    Object.defineProperty(audio(fixture), 'paused', { value: false });

    element(fixture).querySelector<HTMLButtonElement>('.review-audio__toggle')!.click();

    expect(pause).toHaveBeenCalledTimes(1);
  });

  it('offers to pause while the audio plays and to play once it ends', async () => {
    const fixture: ComponentFixture<ReviewAudioComponent> = await createFixture(222);
    const toggleLabel = (): string | null =>
      element(fixture).querySelector('.review-audio__toggle')!.getAttribute('aria-label');

    audio(fixture).dispatchEvent(new Event('play'));
    await fixture.whenStable();
    const whilePlaying: string | null = toggleLabel();
    audio(fixture).dispatchEvent(new Event('ended'));
    await fixture.whenStable();

    expect(whilePlaying).toBe('Pause "Midnight Echo"');
    expect(toggleLabel()).toBe('Play "Midnight Echo"');
  });

  it('jumps to the position chosen on the timeline', async () => {
    const fixture: ComponentFixture<ReviewAudioComponent> = await createFixture(222);
    const seek: HTMLInputElement = element(fixture).querySelector('.review-audio__seek')!;
    seek.value = '120';

    seek.dispatchEvent(new Event('input'));

    expect(audio(fixture).currentTime).toBe(120);
  });

  it('mutes and unmutes the preview', async () => {
    const fixture: ComponentFixture<ReviewAudioComponent> = await createFixture(222);
    const mute: HTMLButtonElement = element(fixture).querySelector('.review-audio__mute')!;

    mute.click();
    await fixture.whenStable();
    const mutedState: [boolean, string | null] = [
      audio(fixture).muted,
      mute.getAttribute('aria-pressed'),
    ];
    mute.click();
    await fixture.whenStable();

    expect(mutedState).toEqual([true, 'true']);
    expect([audio(fixture).muted, mute.getAttribute('aria-pressed')]).toEqual([false, 'false']);
  });
});
