import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideLocationMocks } from '@angular/common/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { MainContainerComponent } from './main-container.component';
import { MainLayoutActions } from '../../../store/ui/main-layout.actions';
import { avatarFeature } from '../../../store/avatar/avatar.feature';
import { notificationsFeature } from '../../../store/notifications/notifications.feature';
import { userFeature } from '../../../store/user/user.feature';
import { authFeature } from '../../../store/auth/auth.feature';
import { initialPlayerState } from '../../../store/player/player.feature';
import { initialSettingsState } from '../../../store/settings/settings.feature';
import { ModalService } from '../../../shared/services/modal-service/modal.service';
import { OnboardingModalComponent } from '../../../features/dialogs/onboarding-modal/onboarding-modal.component';
import { ONBOARDING_MODAL_OPTIONS } from '../../../features/constants/onboarding.constant';

import type { ComponentFixture } from '@angular/core/testing';
import type { DialogRef } from '@angular/cdk/dialog';

describe('MainContainerComponent', () => {
  let fixture: ComponentFixture<MainContainerComponent>;
  let store: MockStore;
  let dispatch: ReturnType<typeof vi.spyOn>;
  let openModal: ReturnType<typeof vi.spyOn>;

  const avatarSources = (): (string | null)[] =>
    Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLImageElement>(
        '.header-profile-image, .sidebar__user-image',
      ),
    ).map((image: HTMLImageElement) => image.getAttribute('src'));

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  beforeEach(async () => {
    TestBed.resetTestingModule();

    await TestBed.configureTestingModule({
      imports: [MainContainerComponent],
      providers: [
        provideRouter([]),
        provideLocationMocks(),
        provideMockStore({
          initialState: { player: initialPlayerState, settings: initialSettingsState },
          selectors: [
            { selector: avatarFeature.selectUrl, value: null },
            { selector: notificationsFeature.selectNotifications, value: [] },
            { selector: notificationsFeature.selectHasUnread, value: false },
            { selector: userFeature.selectFullName, value: 'Ada Lovelace' },
            { selector: userFeature.selectEmail, value: 'ada@example.com' },
            { selector: userFeature.selectNeedsOnboarding, value: false },
          ],
        }),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    dispatch = vi.spyOn(store, 'dispatch');
    openModal = vi.spyOn(TestBed.inject(ModalService), 'open').mockReturnValue({} as DialogRef);
    fixture = TestBed.createComponent(MainContainerComponent);
    await fixture.whenStable();
  });

  it('reports the layout as opened on init', () => {
    expect(dispatch).toHaveBeenCalledExactlyOnceWith(MainLayoutActions.opened());
  });

  it('reports the layout as closed when it is destroyed', () => {
    fixture.destroy();

    expect(dispatch).toHaveBeenLastCalledWith(MainLayoutActions.closed());
  });

  it('opens the onboarding once, without a way to close it, while the user still needs it', async () => {
    store.overrideSelector(userFeature.selectNeedsOnboarding, true);
    store.refreshState();
    await fixture.whenStable();
    store.overrideSelector(userFeature.selectFullName, 'Ada King');
    store.refreshState();
    await fixture.whenStable();

    expect(openModal).toHaveBeenCalledExactlyOnceWith(
      OnboardingModalComponent,
      ONBOARDING_MODAL_OPTIONS,
    );
    expect(ONBOARDING_MODAL_OPTIONS).toMatchObject({ disableClose: true, hasCloseButton: false });
  });

  it('does not open the onboarding for a user who completed it', () => {
    expect(openModal).not.toHaveBeenCalled();
  });

  it('does not open the onboarding for a moderator', async () => {
    store.overrideSelector(authFeature.selectIsAdmin, true);
    store.overrideSelector(userFeature.selectNeedsOnboarding, true);
    store.refreshState();
    await fixture.whenStable();

    expect(openModal).not.toHaveBeenCalled();
  });

  it('shows placeholders in the header and the sidebar without an avatar', () => {
    expect(avatarSources()).toEqual([]);
  });

  it('shows the avatar in the header and the sidebar', async () => {
    store.overrideSelector(avatarFeature.selectUrl, 'blob:avatar');
    store.refreshState();
    await fixture.whenStable();

    expect(avatarSources()).toEqual(['blob:avatar', 'blob:avatar']);
  });

  it('shows the audio player below the page content', () => {
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('.main__column app-audio-player'),
    ).not.toBeNull();
  });

  it('marks the bell in the header while notifications are unread', async () => {
    store.overrideSelector(notificationsFeature.selectHasUnread, true);
    store.refreshState();
    await fixture.whenStable();

    expect(
      (fixture.nativeElement as HTMLElement).querySelector('.header-action-badge'),
    ).not.toBeNull();
  });

  it('reports the opened notifications when the bell is clicked', async () => {
    Array.from<HTMLButtonElement>(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.header-action'),
    )
      .find((button) => button.querySelector('use[href$="#bx-bell"]'))!
      .click();
    await fixture.whenStable();
    document.querySelector('.cdk-overlay-container')?.remove();

    expect(dispatch).toHaveBeenLastCalledWith(MainLayoutActions.notificationsOpened());
  });

  it('gives moderators the moderation menu and no player', async () => {
    store.overrideSelector(authFeature.selectIsAdmin, true);
    store.refreshState();
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement as HTMLElement;

    const items: string[] = Array.from(
      element.querySelectorAll('.sidebar__item-label'),
      (label: Element) => label.textContent.trim(),
    );

    expect(items).toEqual(['Track Management', 'Reports']);
    expect(element.querySelector('app-audio-player')).toBeNull();
  });

  it('gives artists their menu and the player', () => {
    const element: HTMLElement = fixture.nativeElement as HTMLElement;

    const items: string[] = Array.from(
      element.querySelectorAll('.sidebar__item-label'),
      (label: Element) => label.textContent.trim(),
    );

    expect(items).toEqual([
      'Overview',
      'Followers',
      'Media Library',
      'Upload Track',
      'My Uploads',
      'Statistics',
      'Support',
    ]);
    expect(element.querySelector('app-audio-player')).not.toBeNull();
  });
});
