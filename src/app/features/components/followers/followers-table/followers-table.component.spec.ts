import { describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FollowersTableComponent } from './followers-table.component';
import { FollowersSortEnum } from '../../../../core/enums/followers-sort.enum';
import { SortDirectionEnum } from '../../../../core/enums/sort-direction.enum';

import type { ComponentFixture } from '@angular/core/testing';
import type { IFollowerRow } from '../../../models/follower-row.model';

describe('FollowersTableComponent', () => {
  const nova: IFollowerRow = {
    publicId: '6f1c2b4e-3d5a-4c8e-9b7f-1a2b3c4d5e6f',
    displayName: 'Nova',
    avatarUrl: null,
    shortDescription: 'Synthwave curator',
    genres: ['TECHNO'],
    followedAt: '2026-03-10T08:00:00Z',
    following: false,
    canFollow: true,
    position: 21,
    avatarSrc: null,
    isFollowPending: false,
  };

  const createFixture = async (
    rows: readonly IFollowerRow[],
    activeSort: FollowersSortEnum = FollowersSortEnum.FOLLOWED,
  ): Promise<ComponentFixture<FollowersTableComponent>> => {
    await TestBed.configureTestingModule({
      imports: [FollowersTableComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture: ComponentFixture<FollowersTableComponent> =
      TestBed.createComponent(FollowersTableComponent);
    fixture.componentRef.setInput('rows', rows);
    fixture.componentRef.setInput('activeSort', activeSort);
    fixture.componentRef.setInput('direction', SortDirectionEnum.ASC);
    await fixture.whenStable();

    return fixture;
  };

  const element = (fixture: ComponentFixture<FollowersTableComponent>): HTMLElement =>
    fixture.nativeElement as HTMLElement;

  it('shows the place, name, description and following date of a follower', async () => {
    const fixture: ComponentFixture<FollowersTableComponent> = await createFixture([nova]);

    const cells: string[] = Array.from(
      element(fixture).querySelectorAll('.followers-table__cell'),
      (cell: Element) => cell.textContent.trim(),
    );

    expect(cells[0]).toBe('21');
    expect(element(fixture).querySelector('.followers-table__name')?.textContent).toBe('Nova');
    expect(cells[2]).toBe('Synthwave curator');
    expect(cells[4]).toMatch(/2026/);
  });

  it('opens the profile of a follower from their name', async () => {
    const fixture: ComponentFixture<FollowersTableComponent> = await createFixture([nova]);

    const link: HTMLAnchorElement | null =
      element(fixture).querySelector('a.followers-table__user');

    expect(link?.getAttribute('href')).toBe('/users/6f1c2b4e-3d5a-4c8e-9b7f-1a2b3c4d5e6f');
    expect(link?.title).toBe('Open the profile of Nova');
  });

  it('shows two genres and folds the others into a counter that names them', async () => {
    const fixture: ComponentFixture<FollowersTableComponent> = await createFixture([
      { ...nova, genres: ['TECHNO', 'AMBIENT', 'HARD_ROCK', 'GRUNGE'] },
    ]);

    const genres: HTMLElement[] = Array.from(
      element(fixture).querySelectorAll<HTMLElement>('.followers-table__genre'),
    );

    expect(genres.map((genre: HTMLElement) => genre.textContent.trim())).toEqual([
      'Techno',
      'Ambient',
      '+2',
    ]);
    expect(genres[2]?.title).toBe('More genres: Hard Rock / Grunge');
  });

  it('shows a dash for a follower who shares neither description nor genres', async () => {
    const fixture: ComponentFixture<FollowersTableComponent> = await createFixture([
      { ...nova, shortDescription: null, genres: [] },
    ]);

    expect(element(fixture).querySelector('.followers-table__about')?.textContent.trim()).toBe('—');
    expect(element(fixture).querySelector('.followers-table__genres')).toBeNull();
  });

  it('shows the downloaded avatar and a placeholder for a follower without one', async () => {
    const fixture: ComponentFixture<FollowersTableComponent> = await createFixture([
      { ...nova, avatarSrc: 'blob:nova' },
      { ...nova, publicId: '1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d', position: 22 },
    ]);

    const avatars: Element[] = Array.from(
      element(fixture).querySelectorAll('.followers-table__avatar'),
    );

    expect(avatars[0]?.querySelector('img')?.getAttribute('src')).toBe('blob:nova');
    expect(avatars[1]?.querySelector('img')).toBeNull();
  });

  it('asks to follow a follower back', async () => {
    const fixture: ComponentFixture<FollowersTableComponent> = await createFixture([nova]);
    const followClicked = vi.fn();
    fixture.componentInstance.followClicked.subscribe(followClicked);

    element(fixture).querySelector<HTMLButtonElement>('app-follow-button button')?.click();

    expect(followClicked).toHaveBeenCalledExactlyOnceWith(nova.publicId);
  });

  it('asks to unfollow a follower who is followed back', async () => {
    const fixture: ComponentFixture<FollowersTableComponent> = await createFixture([
      { ...nova, following: true },
    ]);
    const unfollowClicked = vi.fn();
    fixture.componentInstance.unfollowClicked.subscribe(unfollowClicked);

    element(fixture).querySelector<HTMLButtonElement>('app-follow-button button')?.click();

    expect(unfollowClicked).toHaveBeenCalledExactlyOnceWith(nova.publicId);
  });

  it('offers no follow back for a private profile', async () => {
    const fixture: ComponentFixture<FollowersTableComponent> = await createFixture([
      { ...nova, canFollow: false },
    ]);

    expect(element(fixture).querySelector('app-follow-button')).toBeNull();
  });

  it('marks the sorted column and asks for another sort', async () => {
    const fixture: ComponentFixture<FollowersTableComponent> = await createFixture(
      [nova],
      FollowersSortEnum.NAME,
    );
    const sortSelected = vi.fn();
    fixture.componentInstance.sortSelected.subscribe(sortSelected);
    const sinceHead: HTMLElement | null = element(fixture).querySelector(
      '.followers-table__head--since',
    );

    sinceHead?.querySelector<HTMLButtonElement>('button')?.click();

    expect(
      element(fixture).querySelector('.followers-table__head--user')?.getAttribute('aria-sort'),
    ).toBe('ascending');
    expect(sinceHead?.getAttribute('aria-sort')).toBe('none');
    expect(sortSelected).toHaveBeenCalledExactlyOnceWith(FollowersSortEnum.FOLLOWED);
  });
});
