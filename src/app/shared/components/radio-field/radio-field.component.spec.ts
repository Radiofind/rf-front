import { describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { RadioFieldComponent } from './radio-field.component';

import type { ComponentFixture } from '@angular/core/testing';
import type { ArtistType } from '../../../core/types/artist-type.type';
import type { ISelectOption } from '../../models/select-option.model';

describe('RadioFieldComponent', () => {
  const options: readonly ISelectOption<ArtistType>[] = [
    { value: 'Artist', label: 'Artist label' },
    { value: 'Band', label: 'Band label' },
  ];

  const createFixture = async (): Promise<ComponentFixture<RadioFieldComponent<ArtistType>>> => {
    await TestBed.configureTestingModule({ imports: [RadioFieldComponent] }).compileComponents();

    const fixture: ComponentFixture<RadioFieldComponent<ArtistType>> =
      TestBed.createComponent<RadioFieldComponent<ArtistType>>(RadioFieldComponent);

    fixture.componentRef.setInput('value', 'Artist');
    fixture.componentRef.setInput('options', options);

    return fixture;
  };

  it('renders one radio per option', async () => {
    const fixture: ComponentFixture<RadioFieldComponent<ArtistType>> = await createFixture();
    await fixture.whenStable();

    const inputs: HTMLInputElement[] = Array.from(fixture.nativeElement.querySelectorAll('input'));

    expect(inputs).toHaveLength(2);
    expect(inputs.map((input) => input.value)).toEqual(['Artist', 'Band']);
    expect(
      Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('label')).map((label) =>
        label.textContent.trim(),
      ),
    ).toEqual(['Artist label', 'Band label']);
  });

  it('checks only the selected option', async () => {
    const fixture: ComponentFixture<RadioFieldComponent<ArtistType>> = await createFixture();
    await fixture.whenStable();

    const inputs: HTMLInputElement[] = Array.from(fixture.nativeElement.querySelectorAll('input'));

    expect(inputs.map((input) => input.checked)).toEqual([true, false]);
  });

  it('renders the field label', async () => {
    const fixture: ComponentFixture<RadioFieldComponent<ArtistType>> = await createFixture();

    fixture.componentRef.setInput('fieldLabel', 'Who are you?');
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.radio-field__label').textContent).toContain(
      'Who are you?',
    );
  });

  it('updates the model and emits touch on change', async () => {
    const fixture: ComponentFixture<RadioFieldComponent<ArtistType>> = await createFixture();
    await fixture.whenStable();

    let touchCount: number = 0;
    fixture.componentInstance.touch.subscribe(() => {
      touchCount += 1;
    });

    fixture.componentInstance.onChange('Band');
    await fixture.whenStable();

    expect(fixture.componentInstance.value()).toBe('Band');
    expect(touchCount).toBe(1);

    const inputs: HTMLInputElement[] = Array.from(fixture.nativeElement.querySelectorAll('input'));
    expect(inputs.map((input) => input.checked)).toEqual([false, true]);
  });

  it('disables every radio when disabled', async () => {
    const fixture: ComponentFixture<RadioFieldComponent<ArtistType>> = await createFixture();

    fixture.componentRef.setInput('disabled', true);
    await fixture.whenStable();

    const inputs: HTMLInputElement[] = Array.from(fixture.nativeElement.querySelectorAll('input'));

    expect(inputs.every((input) => input.disabled)).toBe(true);
  });

  it('switches to the compact variant on demand', async () => {
    const fixture: ComponentFixture<RadioFieldComponent<ArtistType>> = await createFixture();
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.radio-field--compact')).toBeNull();

    fixture.componentRef.setInput('isCompact', true);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.radio-field--compact')).not.toBeNull();
  });

  it('takes the option chosen with the radio button', async () => {
    const fixture: ComponentFixture<RadioFieldComponent<ArtistType>> = await createFixture();
    await fixture.whenStable();

    fixture.nativeElement.querySelectorAll('input')[1].dispatchEvent(new Event('change'));

    expect(fixture.componentInstance.value()).toBe('Band');
  });
});
