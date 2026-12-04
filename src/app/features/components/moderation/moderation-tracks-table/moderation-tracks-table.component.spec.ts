import { describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ModerationTracksTableComponent } from './moderation-tracks-table.component';
import { ModerationTrackSortEnum } from '../../../../core/enums/moderation-track-sort.enum';
import { SortDirectionEnum } from '../../../../core/enums/sort-direction.enum';
import { TrackStatusEnum } from '../../../../core/enums/track-status.enum';

import type { ComponentFixture } from '@angular/core/testing';
import type { Mock } from 'vitest';
import type { IModerationTrack } from '../../../../core/models/moderation.model';

describe('ModerationTracksTableComponent', () => {
  const echo: IModerationTrack = {
    id: 42,
    title: 'Midnight Echo',
    artistName: 'Nova Lane',
    genres: ['SYNTHWAVE', 'AMBIENT'],
    status: TrackStatusEnum.PENDING_REVIEW,
    durationSeconds: 222,
    coverUrl: '/api/tracks/42/cover',
    createdAt: '2026-11-16T10:24:00Z',
  };

  const createFixture = async (
    tracks: readonly IModerationTrack[],
    selectedTrackId: number | null = null,
  ): Promise<ComponentFixture<ModerationTracksTableComponent>> => {
    await TestBed.configureTestingModule({
      imports: [ModerationTracksTableComponent],
    }).compileComponents();
    const fixture: ComponentFixture<ModerationTracksTableComponent> = TestBed.createComponent(
      ModerationTracksTableComponent,
    );
    fixture.componentRef.setInput('tracks', tracks);
    fixture.componentRef.setInput('activeSort', ModerationTrackSortEnum.UPLOADED);
    fixture.componentRef.setInput('direction', SortDirectionEnum.ASC);
    fixture.componentRef.setInput('selectedTrackId', selectedTrackId);
    await fixture.whenStable();

    return fixture;
  };

  const element = (fixture: ComponentFixture<ModerationTracksTableComponent>): HTMLElement =>
    fixture.nativeElement as HTMLElement;

  it('shows the artist, length, first genre and status of a track waiting for review', async () => {
    const fixture: ComponentFixture<ModerationTracksTableComponent> = await createFixture([echo]);
    const cells: string[] = Array.from(
      element(fixture).querySelectorAll('.moderation-table__row td'),
      (cell: Element) => cell.textContent.trim(),
    );

    expect(cells).toEqual([
      'Midnight Echo',
      'Nova Lane',
      expect.stringContaining('2026'),
      '3:42',
      'Synthwave / Retrowave',
      'Pending review',
    ]);
  });

  it('shows a dash when the length is unknown and the code of an unknown genre', async () => {
    const fixture: ComponentFixture<ModerationTracksTableComponent> = await createFixture([
      { ...echo, durationSeconds: null, genres: ['NOT_A_REAL_GENRE'] },
    ]);

    expect(
      element(fixture).querySelector('.moderation-table__cell--number')?.textContent.trim(),
    ).toBe('—');
    expect(
      element(fixture).querySelector('.moderation-table__cell--genre')?.textContent.trim(),
    ).toBe('NOT_A_REAL_GENRE');
  });

  it.each([
    [TrackStatusEnum.APPROVED, 'Approved'],
    [TrackStatusEnum.REJECTED, 'Needs changes'],
  ])('labels a %s track for the moderator', async (status, label) => {
    const fixture: ComponentFixture<ModerationTracksTableComponent> = await createFixture([
      { ...echo, status: status },
    ]);

    expect(element(fixture).querySelector('.moderation-table__status')?.textContent.trim()).toBe(
      label,
    );
  });

  it('opens the review once when the title is clicked', async () => {
    const fixture: ComponentFixture<ModerationTracksTableComponent> = await createFixture([echo]);
    const selected: Mock<(trackId: number) => void> = vi.fn();
    fixture.componentInstance.trackSelected.subscribe(selected);

    element(fixture).querySelector<HTMLButtonElement>('.moderation-table__open')!.click();

    expect(selected).toHaveBeenCalledExactlyOnceWith(42);
  });

  it('opens the review when anywhere in the row is clicked', async () => {
    const fixture: ComponentFixture<ModerationTracksTableComponent> = await createFixture([echo]);
    const selected: Mock<(trackId: number) => void> = vi.fn();
    fixture.componentInstance.trackSelected.subscribe(selected);

    element(fixture).querySelector<HTMLElement>('.moderation-table__cell--genre')!.click();

    expect(selected).toHaveBeenCalledExactlyOnceWith(42);
  });

  it('marks the track under review', async () => {
    const fixture: ComponentFixture<ModerationTracksTableComponent> = await createFixture(
      [echo, { ...echo, id: 7, title: 'Neon Pulse' }],
      7,
    );
    const rows: HTMLElement[] = Array.from(
      element(fixture).querySelectorAll('.moderation-table__row'),
    );

    expect(
      rows.map((row: HTMLElement) => row.classList.contains('moderation-table__row--selected')),
    ).toEqual([false, true]);
    expect(rows[1]?.querySelector('.moderation-table__open')?.getAttribute('aria-pressed')).toBe(
      'true',
    );
  });

  it('asks to sort by the chosen column', async () => {
    const fixture: ComponentFixture<ModerationTracksTableComponent> = await createFixture([echo]);
    const sorted: Mock<(sort: ModerationTrackSortEnum) => void> = vi.fn();
    fixture.componentInstance.sortSelected.subscribe(sorted);

    element(fixture).querySelectorAll<HTMLButtonElement>('.moderation-table__sort')[1]!.click();

    expect(sorted).toHaveBeenCalledExactlyOnceWith(ModerationTrackSortEnum.ARTIST);
  });

  it('tells assistive technology which column sorts the table and how', async () => {
    const fixture: ComponentFixture<ModerationTracksTableComponent> = await createFixture([echo]);
    const sortStates: (string | null)[] = Array.from(
      element(fixture).querySelectorAll('th[aria-sort]'),
      (header: Element) => header.getAttribute('aria-sort'),
    );

    expect(sortStates).toEqual(['none', 'none', 'ascending', 'none']);
  });

  it('announces a descending sort', async () => {
    const fixture: ComponentFixture<ModerationTracksTableComponent> = await createFixture([echo]);
    fixture.componentRef.setInput('direction', SortDirectionEnum.DESC);
    await fixture.whenStable();

    expect(element(fixture).querySelectorAll('th[aria-sort]')[2]?.getAttribute('aria-sort')).toBe(
      'descending',
    );
  });

  it('replaces a cover that fails to load with a placeholder', async () => {
    const fixture: ComponentFixture<ModerationTracksTableComponent> = await createFixture([echo]);

    element(fixture).querySelector('img')!.dispatchEvent(new Event('error'));
    await fixture.whenStable();

    expect(element(fixture).querySelector('img')).toBeNull();
    expect(element(fixture).querySelector('.moderation-table__image--placeholder')).not.toBeNull();
  });
});
