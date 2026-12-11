import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import { provideState, provideStore, Store } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { NEVER, of, throwError } from 'rxjs';
import { followersFeature } from './followers.feature';
import * as followersEffects from './followers.effects';
import { FollowersPageActions } from '../ui/followers-page.actions';
import { MainLayoutActions } from '../ui/main-layout.actions';
import { PublicProfileService } from '../../features/services/public-profile-service/public-profile.service';
import { UploadsPreferencesService } from '../../features/services/uploads-preferences-service/uploads-preferences.service';
import { SnackbarService } from '../../shared/services/snackbar-service/snackbar.service';
import { FollowersEmptyStateEnum } from '../../features/enums/followers-empty-state.enum';
import { FollowersSortEnum } from '../../core/enums/followers-sort.enum';

import type { IFollower } from '../../core/models/follower.model';
import type { IPage } from '../../core/models/page.model';
import type { IFollowerRow } from '../../features/models/follower-row.model';

describe('followers state', () => {
  const nova: IFollower = {
    publicId: '6f1c2b4e-3d5a-4c8e-9b7f-1a2b3c4d5e6f',
    displayName: 'Nova',
    avatarUrl: null,
    shortDescription: 'Synthwave curator',
    genres: ['SYNTHWAVE'],
    followedAt: '2026-03-10T08:00:00Z',
    following: false,
    canFollow: true,
  };

  const pageOf = (items: IFollower[], page: number, totalElements: number): IPage<IFollower> => ({
    items: items,
    page: page,
    size: 10,
    totalElements: totalElements,
    hasNext: false,
  });

  let getFollowers: ReturnType<typeof vi.fn>;
  let getAvatar: ReturnType<typeof vi.fn>;
  let follow: ReturnType<typeof vi.fn>;
  let unfollow: ReturnType<typeof vi.fn>;
  let writePageSize: ReturnType<typeof vi.fn>;
  let snackbar: Record<string, ReturnType<typeof vi.fn>>;

  const configure = (platform: string = 'browser'): Store => {
    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideState(followersFeature),
        provideEffects(followersEffects),
        { provide: PLATFORM_ID, useValue: platform },
        {
          provide: PublicProfileService,
          useValue: {
            getFollowers: getFollowers,
            getAvatar: getAvatar,
            follow: follow,
            unfollow: unfollow,
          },
        },
        { provide: UploadsPreferencesService, useValue: { writePageSize: writePageSize } },
        { provide: SnackbarService, useValue: snackbar },
      ],
    });

    return TestBed.inject<Store>(Store);
  };

  beforeEach(() => {
    TestBed.resetTestingModule();
    getFollowers = vi.fn().mockReturnValue(of(pageOf([nova], 0, 1)));
    getAvatar = vi.fn().mockReturnValue(of(new Blob()));
    follow = vi.fn().mockReturnValue(of(undefined));
    unfollow = vi.fn().mockReturnValue(of(undefined));
    writePageSize = vi.fn();
    snackbar = { success: vi.fn(), error: vi.fn() };
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('loads the latest followers first when the page opens', () => {
    const store: Store = configure();

    store.dispatch(FollowersPageActions.opened({ pageSize: null }));

    expect(getFollowers).toHaveBeenCalledWith({
      search: '',
      sort: 'FOLLOWED',
      direction: 'DESC',
      page: 0,
      size: 10,
    });
    expect(
      store
        .selectSignal(followersFeature.selectRows)()
        ?.map((row) => row.displayName),
    ).toEqual(['Nova']);
  });

  it('opens with the remembered page size', () => {
    const store: Store = configure();

    store.dispatch(FollowersPageActions.opened({ pageSize: 50 }));

    expect(getFollowers).toHaveBeenCalledWith(expect.objectContaining({ size: 50 }));
  });

  it('does not load during server rendering', () => {
    const store: Store = configure('server');

    store.dispatch(FollowersPageActions.opened({ pageSize: null }));

    expect(getFollowers).not.toHaveBeenCalled();
  });

  it('searches the trimmed text only once typing pauses', () => {
    vi.useFakeTimers();
    const store: Store = configure();

    store.dispatch(FollowersPageActions.searchChanged({ search: 'no' }));
    store.dispatch(FollowersPageActions.searchChanged({ search: ' nova ' }));
    vi.advanceTimersByTime(300);

    expect(getFollowers).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ search: 'nova', page: 0 }),
    );
  });

  it('sorts names from A to Z first and flips them on the second click', () => {
    const store: Store = configure();

    store.dispatch(FollowersPageActions.sortSelected({ sort: FollowersSortEnum.NAME }));
    store.dispatch(FollowersPageActions.sortSelected({ sort: FollowersSortEnum.NAME }));

    expect(getFollowers).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ sort: 'NAME', direction: 'ASC' }),
    );
    expect(getFollowers).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ sort: 'NAME', direction: 'DESC' }),
    );
  });

  it('remembers the chosen page size and reloads from the first page', () => {
    const store: Store = configure();
    store.dispatch(FollowersPageActions.pageSelected({ page: 3 }));

    store.dispatch(FollowersPageActions.pageSizeSelected({ size: 20 }));

    expect(writePageSize).toHaveBeenCalledExactlyOnceWith(20);
    expect(getFollowers).toHaveBeenLastCalledWith(expect.objectContaining({ page: 0, size: 20 }));
  });

  it('numbers the followers on from the previous pages', () => {
    getFollowers.mockReturnValue(of(pageOf([nova], 2, 21)));
    const store: Store = configure();

    store.dispatch(FollowersPageActions.pageSelected({ page: 2 }));

    expect(store.selectSignal(followersFeature.selectRows)()?.[0]?.position).toBe(21);
  });

  it.each([
    ['nobody follows the user yet', '', FollowersEmptyStateEnum.NO_FOLLOWERS],
    ['nobody matches the search', 'nova', FollowersEmptyStateEnum.NO_SEARCH_MATCH],
  ])(
    'explains an empty list when %s',
    (_: string, search: string, expected: FollowersEmptyStateEnum) => {
      getFollowers.mockReturnValue(of(pageOf([], 0, 0)));
      const store: Store = configure();

      store.dispatch(FollowersPageActions.searchChanged({ search: search }));
      store.dispatch(FollowersPageActions.retryClicked());

      expect(store.selectSignal(followersFeature.selectEmptyState)()).toBe(expected);
    },
  );

  it('offers a retry when the followers cannot be loaded', () => {
    getFollowers.mockReturnValue(throwError(() => new Error('offline')));
    const store: Store = configure();

    store.dispatch(FollowersPageActions.opened({ pageSize: null }));

    expect(store.selectSignal(followersFeature.selectEmptyState)()).toBe(
      FollowersEmptyStateEnum.LOAD_FAILED,
    );
  });

  it('shows the avatar of a follower who has one from its own object url', () => {
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mira');
    const mira: IFollower = {
      ...nova,
      publicId: '1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d',
      displayName: 'Mira',
      avatarUrl: '/api/users/1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d/avatar',
    };
    getFollowers.mockReturnValue(of(pageOf([nova, mira], 0, 2)));
    const store: Store = configure();

    store.dispatch(FollowersPageActions.opened({ pageSize: null }));

    expect(getAvatar).toHaveBeenCalledExactlyOnceWith(mira.publicId);
    expect(
      store
        .selectSignal(followersFeature.selectRows)()
        ?.map((row: IFollowerRow) => row.avatarSrc),
    ).toEqual([null, 'blob:mira']);
  });

  it('releases the avatar of a follower who is no longer shown', () => {
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mira');
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
    const mira: IFollower = { ...nova, avatarUrl: '/api/users/x/avatar' };
    getFollowers.mockReturnValueOnce(of(pageOf([mira], 0, 2)));
    getFollowers.mockReturnValueOnce(of(pageOf([], 1, 2)));
    const store: Store = configure();
    store.dispatch(FollowersPageActions.opened({ pageSize: null }));

    store.dispatch(FollowersPageActions.pageSelected({ page: 1 }));

    expect(revoke).toHaveBeenCalledExactlyOnceWith('blob:mira');
  });

  it('keeps the follower without an avatar when it cannot be downloaded', () => {
    getAvatar.mockReturnValue(throwError(() => new Error('offline')));
    getFollowers.mockReturnValue(of(pageOf([{ ...nova, avatarUrl: '/api/users/x/avatar' }], 0, 1)));
    const store: Store = configure();

    store.dispatch(FollowersPageActions.opened({ pageSize: null }));

    expect(store.selectSignal(followersFeature.selectRows)()?.[0]?.avatarSrc).toBeNull();
  });

  it('locks the button of a follower while following them back is saved', () => {
    follow.mockReturnValue(NEVER);
    const store: Store = configure();
    store.dispatch(FollowersPageActions.opened({ pageSize: null }));

    store.dispatch(FollowersPageActions.followClicked({ publicId: nova.publicId }));

    expect(store.selectSignal(followersFeature.selectRows)()?.[0]?.isFollowPending).toBe(true);
  });

  it('follows a follower back and reloads the list, which may reveal their details', () => {
    const store: Store = configure();
    store.dispatch(FollowersPageActions.opened({ pageSize: null }));

    store.dispatch(FollowersPageActions.followClicked({ publicId: nova.publicId }));

    expect(follow).toHaveBeenCalledExactlyOnceWith(nova.publicId);
    expect(getFollowers).toHaveBeenCalledTimes(2);
    expect(store.selectSignal(followersFeature.selectRows)()?.[0]?.isFollowPending).toBe(false);
  });

  it('marks a follower as followed back as soon as it is saved', () => {
    getFollowers.mockReturnValueOnce(of(pageOf([nova], 0, 1))).mockReturnValueOnce(NEVER);
    const store: Store = configure();
    store.dispatch(FollowersPageActions.opened({ pageSize: null }));

    store.dispatch(FollowersPageActions.followClicked({ publicId: nova.publicId }));

    expect(store.selectSignal(followersFeature.selectRows)()?.[0]?.following).toBe(true);
  });

  it('unfollows a follower', () => {
    getFollowers.mockReturnValueOnce(of(pageOf([{ ...nova, following: true }], 0, 1)));
    getFollowers.mockReturnValueOnce(NEVER);
    const store: Store = configure();
    store.dispatch(FollowersPageActions.opened({ pageSize: null }));

    store.dispatch(FollowersPageActions.unfollowClicked({ publicId: nova.publicId }));

    expect(unfollow).toHaveBeenCalledExactlyOnceWith(nova.publicId);
    expect(store.selectSignal(followersFeature.selectRows)()?.[0]?.following).toBe(false);
  });

  it('tells the user when following back fails and lets them try again', () => {
    follow.mockReturnValue(throwError(() => new Error('offline')));
    const store: Store = configure();
    store.dispatch(FollowersPageActions.opened({ pageSize: null }));

    store.dispatch(FollowersPageActions.followClicked({ publicId: nova.publicId }));

    expect(snackbar['error']).toHaveBeenCalledExactlyOnceWith('messages.followFailed');
    expect(store.selectSignal(followersFeature.selectRows)()?.[0]).toMatchObject({
      following: false,
      isFollowPending: false,
    });
  });

  it('forgets the followers when the user signs out', () => {
    const store: Store = configure();
    store.dispatch(FollowersPageActions.opened({ pageSize: null }));

    store.dispatch(MainLayoutActions.closed());

    expect(store.selectSignal(followersFeature.selectRows)()).toBeNull();
  });
});
