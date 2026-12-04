import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { TwoFactorMethodModalComponent } from './two-factor-method-modal.component';
import { UserService } from '../../services/user-service/user.service';
import { Constants } from '../../../core/constants/constants';
import { TwoFactorMethodEnum } from '../../../core/enums/two-factor-method.enum';

import type { ComponentFixture } from '@angular/core/testing';
import type { ISecurityOverview } from '../../../core/models/settings.model';

describe('TwoFactorMethodModalComponent', () => {
  let close: ReturnType<typeof vi.fn>;
  let startTwoFactorEnrollment: ReturnType<typeof vi.fn>;
  let confirmTwoFactorEnrollment: ReturnType<typeof vi.fn>;
  let security: ISecurityOverview;

  const createFixture = async (): Promise<ComponentFixture<TwoFactorMethodModalComponent>> => {
    await TestBed.configureTestingModule({
      imports: [TwoFactorMethodModalComponent],
      providers: [
        { provide: DialogRef, useValue: { close: close } },
        { provide: DIALOG_DATA, useValue: { security: security } },
        {
          provide: UserService,
          useValue: {
            startTwoFactorEnrollment: startTwoFactorEnrollment,
            confirmTwoFactorEnrollment: confirmTwoFactorEnrollment,
          },
        },
      ],
    }).compileComponents();

    const fixture: ComponentFixture<TwoFactorMethodModalComponent> = TestBed.createComponent(
      TwoFactorMethodModalComponent,
    );
    await fixture.whenStable();

    return fixture;
  };

  beforeEach(() => {
    TestBed.resetTestingModule();
    close = vi.fn();
    security = {
      twoFactorMethod: TwoFactorMethodEnum.EMAIL,
      email: 'ad***@example.com',
      recoveryEmail: null,
      backupCodesRemaining: 0,
    };
    startTwoFactorEnrollment = vi.fn().mockReturnValue(
      of({
        method: TwoFactorMethodEnum.AUTHENTICATOR,
        destination: null,
        secret: 'JBSWY3DPEHPK3PXP',
        otpauthUri: 'otpauth://totp/RADIOFIND:ada?secret=JBSWY3DPEHPK3PXP&issuer=RADIOFIND',
      }),
    );
    confirmTwoFactorEnrollment = vi
      .fn()
      .mockReturnValue(of({ ...security, twoFactorMethod: TwoFactorMethodEnum.AUTHENTICATOR }));
  });

  it('cannot continue with the method already in use', async () => {
    const fixture: ComponentFixture<TwoFactorMethodModalComponent> = await createFixture();
    fixture.componentInstance.onPasswordChange('secret');

    expect(fixture.componentInstance.canStart()).toBe(false);
  });

  it('offers no recovery email when the profile has none', async () => {
    const fixture: ComponentFixture<TwoFactorMethodModalComponent> = await createFixture();

    const recovery: HTMLInputElement = fixture.nativeElement.querySelector(
      'input[value="RECOVERY_EMAIL"]',
    );

    expect(recovery.disabled).toBe(true);
  });

  it('shows the QR code and key once the authenticator setup starts', async () => {
    const fixture: ComponentFixture<TwoFactorMethodModalComponent> = await createFixture();
    fixture.componentInstance.onMethodChange(TwoFactorMethodEnum.AUTHENTICATOR);
    fixture.componentInstance.onPasswordChange('secret');

    await fixture.componentInstance.onStart();
    await fixture.whenStable();

    expect(startTwoFactorEnrollment).toHaveBeenCalledWith(
      TwoFactorMethodEnum.AUTHENTICATOR,
      'secret',
    );
    expect(fixture.nativeElement.querySelector('.method-modal__qr').src).toMatch(
      /^data:image\/png;base64,/,
    );
    expect(fixture.nativeElement.querySelector('.method-modal__secret').textContent).toBe(
      'JBSWY3DPEHPK3PXP',
    );
  });

  it('names a wrong password and stays on the first step', async () => {
    startTwoFactorEnrollment.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: Constants.HTTP_FORBIDDEN_STATUS })),
    );
    const fixture: ComponentFixture<TwoFactorMethodModalComponent> = await createFixture();
    fixture.componentInstance.onMethodChange(TwoFactorMethodEnum.AUTHENTICATOR);
    fixture.componentInstance.onPasswordChange('wrong');

    await fixture.componentInstance.onStart();

    expect(fixture.componentInstance.enrollment()).toBeNull();
    expect(fixture.componentInstance.errors()[0]?.message).toBe(
      'accountSettings.errors.incorrectPassword',
    );
  });

  it('closes with the new security state once the code is confirmed', async () => {
    const fixture: ComponentFixture<TwoFactorMethodModalComponent> = await createFixture();
    fixture.componentInstance.onMethodChange(TwoFactorMethodEnum.AUTHENTICATOR);
    fixture.componentInstance.onPasswordChange('secret');
    await fixture.componentInstance.onStart();
    fixture.componentInstance.onCodeChange('123456');

    await fixture.componentInstance.onConfirm();

    expect(confirmTwoFactorEnrollment).toHaveBeenCalledWith('123456');
    expect(close).toHaveBeenCalledWith({
      ...security,
      twoFactorMethod: TwoFactorMethodEnum.AUTHENTICATOR,
    });
  });

  it('keeps the dialog open on a wrong code', async () => {
    confirmTwoFactorEnrollment.mockReturnValue(
      throwError(
        () => new HttpErrorResponse({ status: Constants.HTTP_UNPROCESSABLE_CONTENT_STATUS }),
      ),
    );
    const fixture: ComponentFixture<TwoFactorMethodModalComponent> = await createFixture();
    fixture.componentInstance.onMethodChange(TwoFactorMethodEnum.AUTHENTICATOR);
    fixture.componentInstance.onPasswordChange('secret');
    await fixture.componentInstance.onStart();
    fixture.componentInstance.onCodeChange('000000');

    await fixture.componentInstance.onConfirm();

    expect(close).not.toHaveBeenCalled();
    expect(fixture.componentInstance.errors()[0]?.message).toBe(
      'accountSettings.errors.invalidCode',
    );
  });

  it('starts over when the setup has expired', async () => {
    confirmTwoFactorEnrollment.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: Constants.HTTP_GONE_STATUS })),
    );
    const fixture: ComponentFixture<TwoFactorMethodModalComponent> = await createFixture();
    fixture.componentInstance.onMethodChange(TwoFactorMethodEnum.AUTHENTICATOR);
    fixture.componentInstance.onPasswordChange('secret');
    await fixture.componentInstance.onStart();
    fixture.componentInstance.onCodeChange('123456');

    await fixture.componentInstance.onConfirm();

    expect(fixture.componentInstance.enrollment()).toBeNull();
    expect(fixture.componentInstance.errors()[0]?.message).toBe(
      'accountSettings.errors.setupExpired',
    );
  });

  describe('through the form', () => {
    const element = (fixture: ComponentFixture<TwoFactorMethodModalComponent>): HTMLElement =>
      fixture.nativeElement as HTMLElement;

    const chooseMethod = async (
      fixture: ComponentFixture<TwoFactorMethodModalComponent>,
      method: string,
    ): Promise<void> => {
      element(fixture)
        .querySelector<HTMLInputElement>(`input[value="${method}"]`)!
        .dispatchEvent(new Event('change'));
      await fixture.whenStable();
    };

    const typePassword = async (
      fixture: ComponentFixture<TwoFactorMethodModalComponent>,
      password: string,
    ): Promise<void> => {
      const input: HTMLInputElement = element(fixture).querySelector(
        'input[name="current-password"]',
      )!;
      input.value = password;
      input.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };

    const submit = async (
      fixture: ComponentFixture<TwoFactorMethodModalComponent>,
    ): Promise<void> => {
      element(fixture)
        .querySelector('form')!
        .dispatchEvent(new Event('submit', { cancelable: true }));
      await fixture.whenStable();
      await fixture.whenStable();
    };

    it('names the address every emailed code goes to', async () => {
      security = { ...security, recoveryEmail: 're***@example.com' };
      const fixture: ComponentFixture<TwoFactorMethodModalComponent> = await createFixture();

      const destinations: string[] = Array.from(
        element(fixture).querySelectorAll('.method-modal__options .method-modal__destination'),
        (destination: Element) => destination.textContent.trim(),
      );

      expect(destinations).toEqual(['ad***@example.com', 're***@example.com']);
      expect(
        element(fixture).querySelector<HTMLInputElement>('input[value="RECOVERY_EMAIL"]')!.disabled,
      ).toBe(false);
    });

    it('sends nothing while the method in use is still chosen', async () => {
      const fixture: ComponentFixture<TwoFactorMethodModalComponent> = await createFixture();
      await typePassword(fixture, 'secret');

      await submit(fixture);

      expect(startTwoFactorEnrollment).not.toHaveBeenCalled();
    });

    it('asks for the code sent to the new address once an email method is chosen', async () => {
      security = { ...security, recoveryEmail: 're***@example.com' };
      startTwoFactorEnrollment.mockReturnValue(
        of({
          method: TwoFactorMethodEnum.RECOVERY_EMAIL,
          destination: 're***@example.com',
          secret: null,
          otpauthUri: null,
        }),
      );
      const fixture: ComponentFixture<TwoFactorMethodModalComponent> = await createFixture();
      await chooseMethod(fixture, 'RECOVERY_EMAIL');
      await typePassword(fixture, 'secret');

      await submit(fixture);

      expect(startTwoFactorEnrollment).toHaveBeenCalledExactlyOnceWith(
        TwoFactorMethodEnum.RECOVERY_EMAIL,
        'secret',
      );
      expect(element(fixture).querySelector('.method-modal__intro')?.textContent).toContain(
        're***@example.com',
      );
      expect(element(fixture).querySelector('.method-modal__qr')).toBeNull();
    });

    it('shows the typed password on request', async () => {
      const fixture: ComponentFixture<TwoFactorMethodModalComponent> = await createFixture();

      element(fixture).querySelector<HTMLButtonElement>('.action-icon')!.click();
      await fixture.whenStable();

      expect(
        element(fixture).querySelector<HTMLInputElement>('input[name="current-password"]')!.type,
      ).toBe('text');
    });

    it('closes without changes when cancelled', async () => {
      const fixture: ComponentFixture<TwoFactorMethodModalComponent> = await createFixture();

      element(fixture).querySelector<HTMLButtonElement>('.method-modal__actions button')!.click();

      expect(close).toHaveBeenCalledExactlyOnceWith();
    });

    it('confirms the code typed into the cells', async () => {
      security = { ...security, recoveryEmail: 're***@example.com' };
      startTwoFactorEnrollment.mockReturnValue(
        of({
          method: TwoFactorMethodEnum.RECOVERY_EMAIL,
          destination: 're***@example.com',
          secret: null,
          otpauthUri: null,
        }),
      );
      const fixture: ComponentFixture<TwoFactorMethodModalComponent> = await createFixture();
      await chooseMethod(fixture, 'RECOVERY_EMAIL');
      await typePassword(fixture, 'secret');
      await submit(fixture);
      const firstCell: HTMLInputElement = element(fixture).querySelector('.code-field__cell')!;
      firstCell.value = '123456';
      firstCell.dispatchEvent(new Event('input'));
      await fixture.whenStable();

      await submit(fixture);

      expect(confirmTwoFactorEnrollment).toHaveBeenCalledExactlyOnceWith('123456');
    });

    it('confirms nothing while the code is incomplete', async () => {
      security = { ...security, recoveryEmail: 're***@example.com' };
      startTwoFactorEnrollment.mockReturnValue(
        of({
          method: TwoFactorMethodEnum.RECOVERY_EMAIL,
          destination: 're***@example.com',
          secret: null,
          otpauthUri: null,
        }),
      );
      const fixture: ComponentFixture<TwoFactorMethodModalComponent> = await createFixture();
      await chooseMethod(fixture, 'RECOVERY_EMAIL');
      await typePassword(fixture, 'secret');
      await submit(fixture);

      await submit(fixture);

      expect(confirmTwoFactorEnrollment).not.toHaveBeenCalled();
    });

    it('goes back to the choice of method', async () => {
      security = { ...security, recoveryEmail: 're***@example.com' };
      startTwoFactorEnrollment.mockReturnValue(
        of({
          method: TwoFactorMethodEnum.RECOVERY_EMAIL,
          destination: 're***@example.com',
          secret: null,
          otpauthUri: null,
        }),
      );
      const fixture: ComponentFixture<TwoFactorMethodModalComponent> = await createFixture();
      await chooseMethod(fixture, 'RECOVERY_EMAIL');
      await typePassword(fixture, 'secret');
      await submit(fixture);

      element(fixture).querySelector<HTMLButtonElement>('.method-modal__actions button')!.click();
      await fixture.whenStable();

      expect(fixture.componentInstance.enrollment()).toBeNull();
      expect(element(fixture).querySelector('.method-modal__options')).not.toBeNull();
    });
  });

  it.each([
    [
      new HttpErrorResponse({ status: Constants.HTTP_CONFLICT_STATUS }),
      'accountSettings.errors.noRecoveryEmail',
    ],
    [new HttpErrorResponse({ status: 500 }), 'accountSettings.errors.requestFailed'],
    [new Error('offline'), 'accountSettings.errors.requestFailed'],
  ])('explains a failed start (%s)', async (error: Error, message: string) => {
    startTwoFactorEnrollment.mockReturnValue(throwError(() => error));
    const fixture: ComponentFixture<TwoFactorMethodModalComponent> = await createFixture();
    fixture.componentInstance.onMethodChange(TwoFactorMethodEnum.AUTHENTICATOR);
    fixture.componentInstance.onPasswordChange('secret');

    await fixture.componentInstance.onStart();

    expect(fixture.componentInstance.errors()[0]?.message).toBe(message);
  });

  it.each([
    [Constants.HTTP_TOO_MANY_REQUESTS_STATUS, 'accountSettings.errors.setupExpired'],
    [500, 'accountSettings.errors.requestFailed'],
  ])(
    'starts over after a confirmation failing with %s',
    async (status: number, message: string) => {
      confirmTwoFactorEnrollment.mockReturnValue(
        throwError(() => new HttpErrorResponse({ status: status })),
      );
      const fixture: ComponentFixture<TwoFactorMethodModalComponent> = await createFixture();
      fixture.componentInstance.onMethodChange(TwoFactorMethodEnum.AUTHENTICATOR);
      fixture.componentInstance.onPasswordChange('secret');
      await fixture.componentInstance.onStart();
      fixture.componentInstance.onCodeChange('123456');

      await fixture.componentInstance.onConfirm();

      expect(fixture.componentInstance.enrollment()).toBeNull();
      expect(fixture.componentInstance.errors()[0]?.message).toBe(message);
    },
  );
});
