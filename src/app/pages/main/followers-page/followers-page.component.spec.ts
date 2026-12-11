import { afterEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { FollowersPageComponent } from './followers-page.component';
import { UploadsPreferencesService } from '../../../features/services/uploads-preferences-service/uploads-preferences.service';
import { FollowersEmptyStateEnum } from '../../../features/enums/followers-empty-state.enum';
import { FollowersSortEnum } from '../../../core/enums/followers-sort.enum';
import { FollowersPageActions } from '../../../store/ui/followers-page.actions';
import { followersFeature } from '../../../store/followers/followers.feature';

import type { ComponentFixture } from '@angular/core/testing';
import type { IFollowerRow } from '../../../features/models/follower-row.model';

describe('FollowersPageComponent', () => {
  const nova: IFollowerRow = {
    publicId: '6f1c2b4e-3d5a-4c8e-9b7f-1a2b3c4d5e6f',
    displayName: 'Nova',
    avatarUrl: null,
    shortDescription: null,
    genres: [],
    followedAt: '2026-03-10T08:00:00Z',
    following: false,
    canFollow: true,
    position: 1,
    avatarSrc: null,
    isFollowPending: false,
  };

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
    vi.restoreAllMocks();
  });

  const createFixture = async (state: {
    rows: readonly IFollowerRow[] | null;
    emptyState?: FollowersEmptyStateEnum | null;
    search?: string;
    totalElements?: number;
  }): Promise<ComponentFixture<FollowersPageComponent>> => {
    await TestBed.configureTestingModule({
      imports: [FollowersPageComponent],
      providers: [
        provideRouter([]),
        { provide: UploadsPreferencesService, useValue: { readPageSize: () => 20 } },
        provideMockStore({
          selectors: [
            { selector: followersFeature.selectRows, value: state.rows },
            { selector: followersFeature.selectEmptyState, value: state.emptyState ?? null },
            { selector: followersFeature.selectSearch, value: state.search ?? '' },
            { selector: followersFeature.selectTotalElements, value: state.totalElements ?? 0 },
            { selector: followersFeature.selectSort, value: FollowersSortEnum.FOLLOWED },
            { selector: followersFeature.selectVisiblePages, value: [0] },
            { selector: followersFeature.selectTotalPages, value: 1 },
            { selector: followersFeature.selectPageSize, value: 10 },
          ],
        }),
      ],
    }).compileComponents();

    const fixture: ComponentFixture<FollowersPageComponent> =
      TestBed.createComponent(FollowersPageComponent);
    await fixture.whenStable();

    return fixture;
  };

  const element = (fixture: ComponentFixture<FollowersPageComponent>): HTMLElement =>
    fixture.nativeElement as HTMLElement;

  it('opens the followers with the remembered page size', async () => {
    const dispatch = vi.spyOn(MockStore.prototype, 'dispatch');

    await createFixture({ rows: null });

    expect(dispatch).toHaveBeenCalledWith(FollowersPageActions.opened({ pageSize: 20 }));
  });

  it('shows a skeleton until the first page arrives', async () => {
    const fixture: ComponentFixture<FollowersPageComponent> = await createFixture({ rows: null });

    expect(element(fixture).querySelector('app-tracks-skeleton')).not.toBeNull();
    expect(element(fixture).querySelector('.followers__total')).toBeNull();
  });

  it('shows the followers with their total and pages', async () => {
    const fixture: ComponentFixture<FollowersPageComponent> = await createFixture({
      rows: [nova],
      totalElements: 1286,
    });

    expect(element(fixture).querySelectorAll('.followers-table__row')).toHaveLength(1);
    expect(element(fixture).querySelector('app-tracks-pagination')).not.toBeNull();
    expect(element(fixture).querySelector('.followers__total-value')?.textContent).toBe('1.3K');
  });

  it('hides the search while nobody follows the user', async () => {
    const fixture: ComponentFixture<FollowersPageComponent> = await createFixture({
      rows: [],
      emptyState: FollowersEmptyStateEnum.NO_FOLLOWERS,
    });

    expect(element(fixture).querySelector('app-tracks-search')).toBeNull();
    expect(element(fixture).querySelector('.no-followers')).not.toBeNull();
  });

  it('searches for what the user types', async () => {
    const fixture: ComponentFixture<FollowersPageComponent> = await createFixture({ rows: [nova] });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');
    const search: HTMLInputElement = element(fixture).querySelector('.tracks-search__input')!;

    search.value = 'nova';
    search.dispatchEvent(new Event('input'));

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(
      FollowersPageActions.searchChanged({ search: 'nova' }),
    );
  });

  it('clears the search from the empty search result', async () => {
    const fixture: ComponentFixture<FollowersPageComponent> = await createFixture({
      rows: [],
      emptyState: FollowersEmptyStateEnum.NO_SEARCH_MATCH,
      search: 'nova',
    });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    element(fixture).querySelector<HTMLButtonElement>('.no-match__action')?.click();

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(FollowersPageActions.searchReset());
  });

  it('follows a follower back from their row', async () => {
    const fixture: ComponentFixture<FollowersPageComponent> = await createFixture({ rows: [nova] });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    element(fixture).querySelector<HTMLButtonElement>('app-follow-button button')?.click();

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(
      FollowersPageActions.followClicked({ publicId: nova.publicId }),
    );
  });

  it('sorts by the clicked column', async () => {
    const fixture: ComponentFixture<FollowersPageComponent> = await createFixture({ rows: [nova] });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    element(fixture)
      .querySelector<HTMLButtonElement>('.followers-table__head--user .followers-table__sort')
      ?.click();

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(
      FollowersPageActions.sortSelected({ sort: FollowersSortEnum.NAME }),
    );
  });
});
