import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { DialogRef } from '@angular/cdk/dialog';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of, throwError } from 'rxjs';
import { OnboardingModalComponent } from './onboarding-modal.component';
import { UserService } from '../../services/user-service/user.service';
import { authFeature } from '../../../store/auth/auth.feature';
import { OnboardingModalActions } from '../../../store/ui/onboarding-modal.actions';
import { AccountTypeEnum } from '../../../core/enums/account-type.enum';
import { RoleEnum } from '../../../core/enums/role.enum';
import { Links } from '../../../core/constants/links';
import { Constants } from '../../../core/constants/constants';

import type { ComponentFixture } from '@angular/core/testing';

describe('OnboardingModalComponent', () => {
  let close: ReturnType<typeof vi.fn>;
  let navigate: ReturnType<typeof vi.fn>;
  let completeOnboarding: ReturnType<typeof vi.fn>;

  const createFixture = async (): Promise<ComponentFixture<OnboardingModalComponent>> => {
    await TestBed.configureTestingModule({
      imports: [OnboardingModalComponent],
      providers: [
        { provide: DialogRef, useValue: { close: close } },
        { provide: Router, useValue: { navigate: navigate } },
        { provide: UserService, useValue: { completeOnboarding: completeOnboarding } },
        provideMockStore({
          selectors: [{ selector: authFeature.selectRole, value: RoleEnum.USER }],
        }),
      ],
    }).compileComponents();

    const fixture: ComponentFixture<OnboardingModalComponent> =
      TestBed.createComponent(OnboardingModalComponent);
    await fixture.whenStable();

    return fixture;
  };

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  beforeEach(() => {
    TestBed.resetTestingModule();
    close = vi.fn();
    navigate = vi.fn().mockResolvedValue(true);
    completeOnboarding = vi.fn().mockReturnValue(of(undefined));
  });

  it('starts with the listener account chosen and no way back', async () => {
    const fixture: ComponentFixture<OnboardingModalComponent> = await createFixture();
    const element: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(element.querySelector<HTMLInputElement>('input[value="LISTENER"]')!.checked).toBe(true);
    expect(element.querySelector('.onboarding__back')).toBeNull();
  });

  it('shows one more step for a musician than for a listener', async () => {
    const fixture: ComponentFixture<OnboardingModalComponent> = await createFixture();
    const element: HTMLElement = fixture.nativeElement as HTMLElement;
    const listenerDots: number = element.querySelectorAll('.onboarding__dot').length;

    element.querySelector<HTMLInputElement>('input[value="MUSICIAN"]')!.click();
    await fixture.whenStable();

    expect(listenerDots).toBe(2);
    expect(element.querySelectorAll('.onboarding__dot')).toHaveLength(3);
  });

  it('lets the user continue past the genres only once a genre is chosen', async () => {
    const fixture: ComponentFixture<OnboardingModalComponent> = await createFixture();
    const component: OnboardingModalComponent = fixture.componentInstance;
    await component.onContinue();
    const withoutGenre: boolean = component.canContinue();

    component.onGenreToggle(component.genreOptions[0]!.value);

    expect(withoutGenre).toBe(false);
    expect(component.canContinue()).toBe(true);
  });

  it('removes a genre that is chosen a second time', async () => {
    const fixture: ComponentFixture<OnboardingModalComponent> = await createFixture();
    const component: OnboardingModalComponent = fixture.componentInstance;

    component.onGenreToggle(component.genreOptions[0]!.value);
    component.onGenreToggle(component.genreOptions[1]!.value);
    component.onGenreToggle(component.genreOptions[0]!.value);

    expect(component.favouriteGenres()).toEqual([component.genreOptions[1]!.value]);
  });

  it('accepts no more than three genres and locks the remaining tiles', async () => {
    const fixture: ComponentFixture<OnboardingModalComponent> = await createFixture();
    const component: OnboardingModalComponent = fixture.componentInstance;
    await component.onContinue();
    component.onGenreToggle(component.genreOptions[0]!.value);
    component.onGenreToggle(component.genreOptions[1]!.value);
    component.onGenreToggle(component.genreOptions[2]!.value);

    component.onGenreToggle(component.genreOptions[3]!.value);
    await fixture.whenStable();

    expect(component.favouriteGenres()).toEqual(['ROCK', 'METAL', 'PUNK']);
    expect(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.genre-tile input:disabled'),
    ).toHaveLength(20);
  });

  it('frees a tile again once a chosen genre is removed', async () => {
    const fixture: ComponentFixture<OnboardingModalComponent> = await createFixture();
    const component: OnboardingModalComponent = fixture.componentInstance;
    await component.onContinue();
    component.onGenreToggle(component.genreOptions[0]!.value);
    component.onGenreToggle(component.genreOptions[1]!.value);
    component.onGenreToggle(component.genreOptions[2]!.value);

    component.onGenreToggle(component.genreOptions[0]!.value);
    component.onGenreToggle(component.genreOptions[3]!.value);

    expect(component.favouriteGenres()).toEqual(['METAL', 'PUNK', 'ELECTRONIC']);
  });

  it('saves a listener without artist information and shows the final step', async () => {
    const fixture: ComponentFixture<OnboardingModalComponent> = await createFixture();
    const component: OnboardingModalComponent = fixture.componentInstance;
    const dispatch: ReturnType<typeof vi.spyOn> = vi.spyOn(TestBed.inject(MockStore), 'dispatch');
    await component.onContinue();
    component.onGenreToggle(component.genreOptions[9]!.value);
    component.onGenreToggle(component.genreOptions[0]!.value);

    await component.onContinue();
    await fixture.whenStable();

    expect(completeOnboarding).toHaveBeenCalledExactlyOnceWith({
      accountType: AccountTypeEnum.LISTENER,
      mainGenres: ['JAZZ', 'ROCK'],
      artistInformation: null,
    });
    expect(dispatch).toHaveBeenCalledExactlyOnceWith(
      OnboardingModalActions.completed({ accountType: AccountTypeEnum.LISTENER }),
    );
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('.onboarding__subtitle')!.textContent,
    ).toContain('Your listener account is ready');
  });

  it('asks a musician about the artist before saving the artist information', async () => {
    const fixture: ComponentFixture<OnboardingModalComponent> = await createFixture();
    const component: OnboardingModalComponent = fixture.componentInstance;
    component.onAccountTypeChange(AccountTypeEnum.MUSICIAN);
    await component.onContinue();
    component.onGenreToggle(component.genreOptions[0]!.value);
    await component.onContinue();
    await fixture.whenStable();
    const askedBeforeSaving: boolean =
      !!(fixture.nativeElement as HTMLElement).querySelector('app-radio-field') &&
      completeOnboarding.mock.calls.length === 0;
    component.artistForm.typeOfArtist().value.set('Band');
    component.artistForm.artistOrBandName().value.set('  The Engines ');

    await component.onContinue();

    expect(askedBeforeSaving).toBe(true);
    expect(completeOnboarding).toHaveBeenCalledExactlyOnceWith({
      accountType: AccountTypeEnum.MUSICIAN,
      mainGenres: ['ROCK'],
      artistInformation: { typeOfArtist: 'BAND', artistName: 'The Engines', description: null },
    });
  });

  it('keeps the musician on the artist step while the artist name is invalid', async () => {
    const fixture: ComponentFixture<OnboardingModalComponent> = await createFixture();
    const component: OnboardingModalComponent = fixture.componentInstance;
    component.onAccountTypeChange(AccountTypeEnum.MUSICIAN);
    await component.onContinue();
    component.onGenreToggle(component.genreOptions[0]!.value);
    await component.onContinue();
    component.artistForm.artistOrBandName().value.set('Артист');

    await component.onContinue();

    expect(completeOnboarding).not.toHaveBeenCalled();
    expect(component.step()).toBe('artistInformation');
  });

  it('goes back one step and keeps the chosen genres', async () => {
    const fixture: ComponentFixture<OnboardingModalComponent> = await createFixture();
    const component: OnboardingModalComponent = fixture.componentInstance;
    component.onAccountTypeChange(AccountTypeEnum.MUSICIAN);
    await component.onContinue();
    component.onGenreToggle(component.genreOptions[0]!.value);
    await component.onContinue();
    await fixture.whenStable();

    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('.onboarding__back')!
      .click();
    await fixture.whenStable();

    expect(component.step()).toBe('genres');
    expect(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.genre-tile--selected'),
    ).toHaveLength(1);
  });

  it('stays on the last step and explains the failure when saving fails', async () => {
    completeOnboarding.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 500 })));
    const fixture: ComponentFixture<OnboardingModalComponent> = await createFixture();
    const component: OnboardingModalComponent = fixture.componentInstance;
    await component.onContinue();
    component.onGenreToggle(component.genreOptions[0]!.value);

    await component.onContinue();
    await fixture.whenStable();

    expect(component.step()).toBe('genres');
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('.onboarding__error')!.textContent,
    ).toContain('We could not save your choices');
  });

  it('treats an onboarding completed elsewhere as done', async () => {
    completeOnboarding.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: Constants.HTTP_CONFLICT_STATUS })),
    );
    const fixture: ComponentFixture<OnboardingModalComponent> = await createFixture();
    const component: OnboardingModalComponent = fixture.componentInstance;
    await component.onContinue();
    component.onGenreToggle(component.genreOptions[0]!.value);

    await component.onContinue();

    expect(component.step()).toBe('completed');
  });

  it('closes and leads to the home page when the user starts discovering', async () => {
    const fixture: ComponentFixture<OnboardingModalComponent> = await createFixture();
    const component: OnboardingModalComponent = fixture.componentInstance;
    await component.onContinue();
    component.onGenreToggle(component.genreOptions[0]!.value);
    await component.onContinue();
    await fixture.whenStable();

    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('.onboarding__action button')!
      .click();
    await fixture.whenStable();

    expect(close).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledWith([Links.MEDIA_LIBRARY_URL]);
  });
});
