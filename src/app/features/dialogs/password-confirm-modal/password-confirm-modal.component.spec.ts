import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { PasswordConfirmModalComponent } from './password-confirm-modal.component';
import { Constants } from '../../../core/constants/constants';

import type { ComponentFixture } from '@angular/core/testing';

describe('PasswordConfirmModalComponent', () => {
  let close: ReturnType<typeof vi.fn>;
  let submit: ReturnType<typeof vi.fn>;

  const createFixture = async (): Promise<ComponentFixture<PasswordConfirmModalComponent>> => {
    await TestBed.configureTestingModule({
      imports: [PasswordConfirmModalComponent],
      providers: [
        { provide: DialogRef, useValue: { close: close } },
        {
          provide: DIALOG_DATA,
          useValue: {
            message: 'accountSettings.deleteAccountMessage',
            confirmText: 'accountSettings.deleteAccount',
            submit: submit,
          },
        },
      ],
    }).compileComponents();

    const fixture: ComponentFixture<PasswordConfirmModalComponent> = TestBed.createComponent(
      PasswordConfirmModalComponent,
    );
    await fixture.whenStable();

    return fixture;
  };

  beforeEach(() => {
    TestBed.resetTestingModule();
    close = vi.fn();
    submit = vi.fn().mockReturnValue(of('done'));
  });

  it('cannot be confirmed without a password', async () => {
    const fixture: ComponentFixture<PasswordConfirmModalComponent> = await createFixture();

    await fixture.componentInstance.onConfirm();

    expect(submit).not.toHaveBeenCalled();
  });

  it('closes with the result of the confirmed action', async () => {
    const fixture: ComponentFixture<PasswordConfirmModalComponent> = await createFixture();
    fixture.componentInstance.onPasswordChange('secret');

    await fixture.componentInstance.onConfirm();

    expect(submit).toHaveBeenCalledWith('secret');
    expect(close).toHaveBeenCalledWith('done');
  });

  it('stays open and names a wrong password', async () => {
    submit.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: Constants.HTTP_FORBIDDEN_STATUS })),
    );
    const fixture: ComponentFixture<PasswordConfirmModalComponent> = await createFixture();
    fixture.componentInstance.onPasswordChange('wrong');

    await fixture.componentInstance.onConfirm();

    expect(close).not.toHaveBeenCalled();
    expect(fixture.componentInstance.errors()[0]?.message).toBe(
      'accountSettings.errors.incorrectPassword',
    );
  });

  it('reports any other failure as a general error', async () => {
    submit.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: Constants.HTTP_CONFLICT_STATUS })),
    );
    const fixture: ComponentFixture<PasswordConfirmModalComponent> = await createFixture();
    fixture.componentInstance.onPasswordChange('secret');

    await fixture.componentInstance.onConfirm();

    expect(fixture.componentInstance.errors()[0]?.message).toBe(
      'accountSettings.errors.requestFailed',
    );
  });

  it('confirms the password typed into the field with Enter', async () => {
    const fixture: ComponentFixture<PasswordConfirmModalComponent> = await createFixture();
    const input: HTMLInputElement = (fixture.nativeElement as HTMLElement).querySelector(
      'input[name="current-password"]',
    )!;
    input.value = 'secret';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    (fixture.nativeElement as HTMLElement)
      .querySelector('form')!
      .dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();

    expect(submit).toHaveBeenCalledExactlyOnceWith('secret');
  });

  it('shows the typed password on request', async () => {
    const fixture: ComponentFixture<PasswordConfirmModalComponent> = await createFixture();

    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('.action-icon')!
      .click();
    await fixture.whenStable();

    expect(
      (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
        'input[name="current-password"]',
      )!.type,
    ).toBe('text');
  });

  it('closes without confirming when cancelled', async () => {
    const fixture: ComponentFixture<PasswordConfirmModalComponent> = await createFixture();

    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('.password-confirm__actions button')!
      .click();

    expect(close).toHaveBeenCalledExactlyOnceWith();
    expect(submit).not.toHaveBeenCalled();
  });

  it('explains a dangerous action and marks its button', async () => {
    await TestBed.configureTestingModule({
      imports: [PasswordConfirmModalComponent],
      providers: [
        { provide: DialogRef, useValue: { close: close } },
        {
          provide: DIALOG_DATA,
          useValue: {
            message: 'accountSettings.deleteAccountMessage',
            description: 'accountSettings.deleteAccountDescription',
            confirmText: 'accountSettings.deleteAccount',
            isDanger: true,
            submit: submit,
          },
        },
      ],
    }).compileComponents();
    const fixture: ComponentFixture<PasswordConfirmModalComponent> = TestBed.createComponent(
      PasswordConfirmModalComponent,
    );
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('.password-confirm__description')).not.toBeNull();
    expect(element.querySelector('button[type="submit"]')?.classList).toContain('button--danger');
  });
});
