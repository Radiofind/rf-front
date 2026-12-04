import { afterEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { HeaderComponent } from './header.component';
import { Constants } from '../../../core/constants/constants';
import { Router } from '@angular/router';
import { Links } from '../../../core/constants/links';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { HeaderActions } from '../../../store/ui/header.actions';

import type { ComponentFixture } from '@angular/core/testing';
import type { INotification } from '../../../core/models/notification.model';

describe('HeaderComponent', () => {
  let activeFixture: ComponentFixture<HeaderComponent> | undefined;

  const createFixture = async (): Promise<ComponentFixture<HeaderComponent>> => {
    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [provideMockStore()],
    }).compileComponents();

    activeFixture = TestBed.createComponent(HeaderComponent);

    return activeFixture;
  };

  const createMainFixture = async (): Promise<ComponentFixture<HeaderComponent>> => {
    const fixture: ComponentFixture<HeaderComponent> = await createFixture();

    fixture.componentRef.setInput('isMainApplication', true);
    await fixture.whenStable();

    return fixture;
  };

  const popoverPanel = (): HTMLElement | null => document.querySelector('.popover');

  afterEach(() => {
    activeFixture?.destroy();
    activeFixture = undefined;

    document.querySelectorAll('.cdk-overlay-container').forEach((container) => {
      container.remove();
    });
  });

  it('renders the brand title', async () => {
    const fixture: ComponentFixture<HeaderComponent> = await createFixture();
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.header-title').textContent).toBe('RADIOFIND');
  });

  it('labels the logo with the translated brand name', async () => {
    const fixture: ComponentFixture<HeaderComponent> = await createFixture();
    await fixture.whenStable();

    const logo: SVGElement = fixture.nativeElement.querySelector('.header-logo svg');

    expect(logo.getAttribute('aria-label')).toBe('Logo');
  });

  it('renders the search and the actions only for the main application', async () => {
    const fixture: ComponentFixture<HeaderComponent> = await createFixture();
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.header-main')).toBeNull();

    fixture.componentRef.setInput('isMainApplication', true);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.header-search-input')).not.toBeNull();
    expect(fixture.nativeElement.querySelectorAll('app-popover').length).toBe(3);
  });

  it('clears the search value with the clear action', async () => {
    const fixture: ComponentFixture<HeaderComponent> = await createMainFixture();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('.header-search-input');

    input.value = 'daft punk';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(fixture.componentInstance.searchValue()).toBe('daft punk');

    fixture.nativeElement.querySelector('.header-search-clear').click();
    await fixture.whenStable();

    expect(fixture.componentInstance.searchValue()).toBe(Constants.EMPTY_STRING);
    expect(fixture.nativeElement.querySelector('.header-search-clear')).toBeNull();
  });

  it('opens the messages popover with its empty state', async () => {
    const fixture: ComponentFixture<HeaderComponent> = await createMainFixture();

    const trigger: HTMLButtonElement =
      fixture.nativeElement.querySelector(`[aria-label="Messages"]`);

    trigger.click();
    await fixture.whenStable();

    expect(popoverPanel()?.querySelector('.popover__title')?.textContent).toBe('Messages');
    expect(popoverPanel()?.querySelector('.empty__title')?.textContent).toBe('No messages yet');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
  });

  it('opens the notifications popover with its empty state', async () => {
    const fixture: ComponentFixture<HeaderComponent> = await createMainFixture();

    fixture.nativeElement.querySelector(`[aria-label="Notifications"]`).click();
    await fixture.whenStable();

    expect(popoverPanel()?.querySelector('.popover__title')?.textContent).toBe('Notifications');
    expect(popoverPanel()?.querySelector('.empty__title')?.textContent).toBe(
      'You are all caught up',
    );
  });

  describe('notifications', () => {
    const submittedTrack: INotification = {
      id: 5,
      type: 'TRACK_SUBMITTED_FOR_REVIEW',
      read: false,
      createdAt: '2026-11-05T11:58:00Z',
      track: null,
    };

    it('marks the bell while there are unread notifications', async () => {
      const fixture: ComponentFixture<HeaderComponent> = await createMainFixture();
      fixture.componentRef.setInput('hasUnreadNotifications', true);
      await fixture.whenStable();

      const bell: HTMLButtonElement = fixture.nativeElement.querySelector(
        '[aria-label="Notifications, unread"]',
      );

      expect(bell.querySelector('.header-action-badge')).not.toBeNull();
    });

    it('lists the notifications instead of the empty state', async () => {
      const fixture: ComponentFixture<HeaderComponent> = await createMainFixture();
      fixture.componentRef.setInput('notifications', [submittedTrack]);
      await fixture.whenStable();

      fixture.nativeElement.querySelector('[aria-label="Notifications"]').click();
      await fixture.whenStable();

      expect(popoverPanel()?.querySelectorAll('.notification-list__item')).toHaveLength(1);
      expect(popoverPanel()?.querySelector('.empty__title')).toBeNull();
    });
  });

  it('places the account item before profile and the premium item after it', async () => {
    const fixture: ComponentFixture<HeaderComponent> = await createMainFixture();

    fixture.nativeElement.querySelector(`[aria-label="Profile"]`).click();
    await fixture.whenStable();

    const labels: string[] = Array.from(
      document.querySelectorAll('.header-menu-item-label'),
      (label) => label.textContent,
    );

    expect(labels).toEqual(['Account', 'Profile', 'Upgrade to Premium', 'Settings', 'Log out']);
    expect(document.querySelector('.header-menu-entry--mobile')?.textContent).toContain('Account');
    expect(document.querySelector('.header-menu-entry--compact')?.textContent).toContain(
      'Upgrade to Premium',
    );
  });

  it('emits the account and upgrade actions from the profile menu', async () => {
    const fixture: ComponentFixture<HeaderComponent> = await createMainFixture();

    const accountSpy = vi.fn();
    const upgradeSpy = vi.fn();
    fixture.componentInstance.openAccountAction.subscribe(accountSpy);
    fixture.componentInstance.upgradeAction.subscribe(upgradeSpy);

    fixture.componentInstance.onProfileMenuItemSelect('account');
    fixture.componentInstance.onProfileMenuItemSelect('upgrade');

    expect(accountSpy).toHaveBeenCalledTimes(1);
    expect(upgradeSpy).toHaveBeenCalledTimes(1);
  });

  it('navigates to the profile page when the profile item is selected', async () => {
    const fixture: ComponentFixture<HeaderComponent> = await createMainFixture();

    const navigateSpy = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    fixture.componentInstance.onProfileMenuItemSelect('profile');

    expect(navigateSpy).toHaveBeenCalledTimes(1);
    expect(navigateSpy).toHaveBeenCalledWith([Links.PROFILE_URL]);
  });

  it('navigates to the profile page from the rendered profile menu', async () => {
    const fixture: ComponentFixture<HeaderComponent> = await createMainFixture();

    const navigateSpy = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    fixture.nativeElement.querySelector('[aria-label="Profile"]').click();
    await fixture.whenStable();

    const profileItem: HTMLButtonElement | undefined = Array.from(
      document.querySelectorAll<HTMLButtonElement>('.header-menu-item'),
    ).find((item) => item.textContent.trim() === 'Profile');

    expect(profileItem).toBeDefined();

    profileItem!.click();
    await fixture.whenStable();

    expect(navigateSpy).toHaveBeenCalledWith([Links.PROFILE_URL]);
    expect(popoverPanel()).toBeNull();
  });

  it('navigates to the general settings when the settings item is selected', async () => {
    const fixture: ComponentFixture<HeaderComponent> = await createMainFixture();

    const navigateSpy = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    fixture.componentInstance.onProfileMenuItemSelect('settings');

    expect(navigateSpy).toHaveBeenCalledTimes(1);
    expect(navigateSpy).toHaveBeenCalledWith([Links.GENERAL_SETTINGS_URL]);
  });

  it('navigates to the general settings from the rendered profile menu', async () => {
    const fixture: ComponentFixture<HeaderComponent> = await createMainFixture();

    const navigateSpy = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    fixture.nativeElement.querySelector('[aria-label="Profile"]').click();
    await fixture.whenStable();

    const settingsItem: HTMLButtonElement | undefined = Array.from(
      document.querySelectorAll<HTMLButtonElement>('.header-menu-item'),
    ).find((item) => item.textContent.trim() === 'Settings');

    expect(settingsItem).toBeDefined();

    settingsItem!.click();
    await fixture.whenStable();

    expect(navigateSpy).toHaveBeenCalledWith(['settings/general']);
    expect(popoverPanel()).toBeNull();
  });

  it('reports the log out from the rendered profile menu', async () => {
    const fixture: ComponentFixture<HeaderComponent> = await createMainFixture();
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    fixture.nativeElement.querySelector('[aria-label="Profile"]').click();
    await fixture.whenStable();
    Array.from(document.querySelectorAll<HTMLButtonElement>('.header-menu-item'))
      .find((item) => item.textContent.trim() === 'Log out')!
      .click();
    await fixture.whenStable();

    expect(dispatch).toHaveBeenCalledWith(HeaderActions.logOutClicked());
  });

  it('hides the premium offer and messages from moderators', async () => {
    const fixture: ComponentFixture<HeaderComponent> = await createFixture();
    fixture.componentRef.setInput('isMainApplication', true);
    fixture.componentRef.setInput('isModerator', true);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('.header-premium')).toBeNull();
    expect(element.querySelector('[aria-label="Messages"]')).toBeNull();
  });

  it('keeps the artist profile and premium out of the account menu of moderators', async () => {
    const fixture: ComponentFixture<HeaderComponent> = await createFixture();
    fixture.componentRef.setInput('isModerator', true);

    expect(fixture.componentInstance.profileMenuItems().map((item) => item.id)).toEqual([
      'account',
      'settings',
      'log-out',
    ]);
  });

  it('offers the premium upgrade from the header button', async () => {
    const fixture: ComponentFixture<HeaderComponent> = await createMainFixture();
    const upgrade = vi.fn();
    fixture.componentInstance.upgradeAction.subscribe(upgrade);

    fixture.nativeElement.querySelector('.header-premium button').click();

    expect(upgrade).toHaveBeenCalledTimes(1);
  });

  it('marks unread messages', async () => {
    const fixture: ComponentFixture<HeaderComponent> = await createMainFixture();
    fixture.componentRef.setInput('hasUnreadMessages', true);
    await fixture.whenStable();

    expect(
      fixture.nativeElement.querySelector('[aria-label="Messages"] .header-action-badge'),
    ).not.toBeNull();
  });
});
