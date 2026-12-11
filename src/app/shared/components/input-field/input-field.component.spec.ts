import { describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { InputFieldComponent } from './input-field.component';
import { InputTypeEnum } from '../../../core/enums/input-type.enum';

import type { ComponentFixture } from '@angular/core/testing';
import type { ValidationError } from '@angular/forms/signals';
import type { Mock } from 'vitest';

describe('InputFieldComponent', () => {
  const errors: readonly ValidationError.WithOptionalFieldTree[] = [
    { kind: 'required', message: 'Field is required' },
  ] as readonly ValidationError.WithOptionalFieldTree[];

  const createFixture = async (): Promise<ComponentFixture<InputFieldComponent>> => {
    await TestBed.configureTestingModule({ imports: [InputFieldComponent] }).compileComponents();
    return TestBed.createComponent(InputFieldComponent);
  };

  it('renders a text input by default', async () => {
    const fixture: ComponentFixture<InputFieldComponent> = await createFixture();
    await fixture.whenStable();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('.field-input');

    expect(input.type).toBe(InputTypeEnum.TEXT);
    expect(fixture.nativeElement.querySelector('.field-textarea')).toBeNull();
  });

  it('renders a textarea with the configured rows instead of an input', async () => {
    const fixture: ComponentFixture<InputFieldComponent> = await createFixture();

    fixture.componentRef.setInput('isTextareaField', true);
    fixture.componentRef.setInput('textareaRows', 4);
    await fixture.whenStable();

    const textarea: HTMLTextAreaElement = fixture.nativeElement.querySelector('.field-textarea');

    expect(textarea.rows).toBe(4);
    expect(fixture.nativeElement.querySelector('.field-input')).toBeNull();
  });

  it('renders label, optional marker and icon', async () => {
    const fixture: ComponentFixture<InputFieldComponent> = await createFixture();

    fixture.componentRef.setInput('fieldLabel', 'Recovery Email');
    fixture.componentRef.setInput('hasOptionalLabel', true);
    fixture.componentRef.setInput('icon', 'bx-envelope-alt');
    await fixture.whenStable();

    const label: HTMLElement = fixture.nativeElement.querySelector('.label');

    expect(label.textContent).toContain('Recovery Email');
    expect(label.textContent).toContain('(optional)');
    expect(fixture.nativeElement.querySelector('i.default use').getAttribute('href')).toMatch(
      /#bx-envelope-alt$/,
    );
  });

  it('writes typed input into the value model', async () => {
    const fixture: ComponentFixture<InputFieldComponent> = await createFixture();
    await fixture.whenStable();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('.field-input');
    input.value = 'user@example.com';
    input.dispatchEvent(new Event('input'));

    expect(fixture.componentInstance.value()).toBe('user@example.com');
  });

  it('writes typed textarea content into the value model', async () => {
    const fixture: ComponentFixture<InputFieldComponent> = await createFixture();

    fixture.componentRef.setInput('isTextareaField', true);
    await fixture.whenStable();

    const textarea: HTMLTextAreaElement = fixture.nativeElement.querySelector('.field-textarea');
    textarea.value = 'About my music';
    textarea.dispatchEvent(new Event('input'));

    expect(fixture.componentInstance.value()).toBe('About my music');
  });

  it('emits touch on blur', async () => {
    const fixture: ComponentFixture<InputFieldComponent> = await createFixture();
    await fixture.whenStable();

    let touchCount: number = 0;
    fixture.componentInstance.touch.subscribe(() => {
      touchCount += 1;
    });

    fixture.nativeElement.querySelector('.field-input').dispatchEvent(new Event('blur'));

    expect(touchCount).toBe(1);
  });

  it('hides errors while the field is neither touched nor dirty', async () => {
    const fixture: ComponentFixture<InputFieldComponent> = await createFixture();

    fixture.componentRef.setInput('errors', errors);
    await fixture.whenStable();

    expect(fixture.componentInstance.visibleErrors()).toEqual([]);
    expect(fixture.componentInstance.isInputInvalid()).toBe(false);
    expect(fixture.nativeElement.querySelector('.error-message').textContent.trim()).toBe('');
  });

  it.each(['touched', 'dirty'])('shows errors once the field is %s', async (flag) => {
    const fixture: ComponentFixture<InputFieldComponent> = await createFixture();

    fixture.componentRef.setInput('errors', errors);
    fixture.componentRef.setInput(flag, true);
    await fixture.whenStable();

    expect(fixture.componentInstance.isInputInvalid()).toBe(true);
    expect(fixture.nativeElement.querySelector('.error-message').textContent).toContain(
      'Field is required',
    );
    expect(fixture.nativeElement.querySelector('.field-input').classList).toContain('invalid');
  });

  it('emits inputActionEmiter from the action button', async () => {
    const fixture: ComponentFixture<InputFieldComponent> = await createFixture();

    fixture.componentRef.setInput('hasInputAction', true);
    fixture.componentRef.setInput('inputActionIcon', 'bx-eye');
    await fixture.whenStable();

    let actionCount: number = 0;
    fixture.componentInstance.inputActionEmiter.subscribe(() => {
      actionCount += 1;
    });

    fixture.nativeElement.querySelector('.action-icon').click();

    expect(actionCount).toBe(1);
  });

  it('emits additionalFieldAction from the secondary label', async () => {
    const fixture: ComponentFixture<InputFieldComponent> = await createFixture();

    fixture.componentRef.setInput('additionalFieldLabel', 'Forgot password?');
    await fixture.whenStable();

    let actionCount: number = 0;
    fixture.componentInstance.additionalFieldAction.subscribe(() => {
      actionCount += 1;
    });

    fixture.nativeElement.querySelector('.label-color').click();

    expect(actionCount).toBe(1);
  });

  it('forwards disabled and required to the native input', async () => {
    const fixture: ComponentFixture<InputFieldComponent> = await createFixture();

    fixture.componentRef.setInput('disabled', true);
    fixture.componentRef.setInput('required', true);
    await fixture.whenStable();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('.field-input');

    expect(input.disabled).toBe(true);
    expect(input.required).toBe(true);
  });

  it('renders no icon element when no icon class is given', async () => {
    const fixture: ComponentFixture<InputFieldComponent> = await createFixture();
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.default')).toBeNull();
    expect(fixture.nativeElement.querySelector('.field--no-icon')).not.toBeNull();
  });

  it('switches to the compact variant on demand', async () => {
    const fixture: ComponentFixture<InputFieldComponent> = await createFixture();
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.field--compact')).toBeNull();

    fixture.componentRef.setInput('isCompact', true);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.field--compact')).not.toBeNull();
  });

  describe('character counter', () => {
    const counter = (fixture: ComponentFixture<InputFieldComponent>): HTMLElement | null =>
      (fixture.nativeElement as HTMLElement).querySelector('.field-counter');

    it('is hidden without a character limit', async () => {
      const fixture: ComponentFixture<InputFieldComponent> = await createFixture();

      fixture.componentRef.setInput('isTextareaField', true);
      await fixture.whenStable();

      expect(counter(fixture)).toBeNull();
    });

    it('shows the typed length against the limit', async () => {
      const fixture: ComponentFixture<InputFieldComponent> = await createFixture();

      fixture.componentRef.setInput('isTextareaField', true);
      fixture.componentRef.setInput('characterLimit', 160);
      fixture.componentRef.setInput('value', 'Ambient');
      await fixture.whenStable();

      expect(counter(fixture)!.textContent.trim()).toBe('7/160');
      expect(counter(fixture)!.classList).not.toContain('field-counter--exceeded');
    });

    it('highlights the counter once the limit is exceeded', async () => {
      const fixture: ComponentFixture<InputFieldComponent> = await createFixture();

      fixture.componentRef.setInput('isTextareaField', true);
      fixture.componentRef.setInput('characterLimit', 3);
      fixture.componentRef.setInput('value', 'Jazz');
      await fixture.whenStable();

      expect(counter(fixture)!.textContent.trim()).toBe('4/3');
      expect(counter(fixture)!.classList).toContain('field-counter--exceeded');
    });
  });

  it('renders a read-only input with a decorative trailing icon', async () => {
    const fixture: ComponentFixture<InputFieldComponent> = await createFixture();

    fixture.componentRef.setInput('isReadonly', true);
    fixture.componentRef.setInput('trailingIcon', 'bx-lock');
    await fixture.whenStable();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('.field-input');
    const icon: HTMLElement = fixture.nativeElement.querySelector('.trailing-icon');

    expect(input.readOnly).toBe(true);
    expect(icon.querySelector('use')?.getAttribute('href')).toMatch(/#bx-lock$/);
    expect(icon.getAttribute('aria-hidden')).toBe('true');
  });

  it('renders an editable input without a trailing icon by default', async () => {
    const fixture: ComponentFixture<InputFieldComponent> = await createFixture();
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.field-input').readOnly).toBe(false);
    expect(fixture.nativeElement.querySelector('.trailing-icon')).toBeNull();
  });

  it('renders a hint after the label', async () => {
    const fixture: ComponentFixture<InputFieldComponent> = await createFixture();

    fixture.componentRef.setInput('fieldLabel', 'Artist / Band');
    fixture.componentRef.setInput('fieldHint', '(from your account information)');
    await fixture.whenStable();

    expect(
      fixture.nativeElement.querySelector('.label').textContent.replace(/\s+/g, ' ').trim(),
    ).toBe('Artist / Band (from your account information)');
  });

  it('emits additionalFieldAction from the keyboard on the secondary label', async () => {
    const fixture: ComponentFixture<InputFieldComponent> = await createFixture();
    fixture.componentRef.setInput('additionalFieldLabel', 'Forgot password?');
    await fixture.whenStable();
    const action: Mock<() => void> = vi.fn();
    fixture.componentInstance.additionalFieldAction.subscribe(action);

    fixture.nativeElement
      .querySelector('.label-color')
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));

    expect(action).toHaveBeenCalledTimes(1);
  });
});
