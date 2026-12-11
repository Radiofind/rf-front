import { Component, computed, input, model, output } from '@angular/core';
import { Constants } from '../../../core/constants/constants';
import { InputTypeEnum } from '../../../core/enums/input-type.enum';
import { TranslatePipe } from '../../pipes/translate/translate.pipe';
import { TranslateErrorPipe } from '../../pipes/translate-error/translate-error.pipe';
import { SvgIconComponent } from '../svg-icon/svg-icon.component';

import type { OutputEmitterRef, InputSignal, ModelSignal, Signal } from '@angular/core';
import type { FormValueControl, ValidationError } from '@angular/forms/signals';
import type { InputType } from '../../../core/types/input-type.type';
import type { IconName } from '../../../core/types/icon-name.type';

@Component({
  selector: 'app-input-field',
  templateUrl: './input-field.component.html',
  styleUrl: './input-field.component.scss',
  imports: [SvgIconComponent, TranslatePipe, TranslateErrorPipe],
})
export class InputFieldComponent implements FormValueControl<string> {
  public readonly value: ModelSignal<string> = model<string>(Constants.EMPTY_STRING);

  public readonly errors: InputSignal<readonly ValidationError.WithOptionalFieldTree[]> = input<
    readonly ValidationError.WithOptionalFieldTree[]
  >([]);

  public readonly touched: InputSignal<boolean> = input<boolean>(false);

  public readonly dirty: InputSignal<boolean> = input<boolean>(false);

  public readonly disabled: InputSignal<boolean> = input<boolean>(false);

  public readonly name: InputSignal<string> = input<string>(Constants.EMPTY_STRING);

  public readonly required: InputSignal<boolean> = input<boolean>(false);

  public readonly touch: OutputEmitterRef<void> = output();

  public readonly additionalClass: InputSignal<string | null> = input<string | null>(null);

  public readonly fieldLabel: InputSignal<string | null> = input<string | null>(null);

  public readonly additionalFieldLabel: InputSignal<string | null> = input<string | null>(null);

  public readonly hasOptionalLabel: InputSignal<boolean> = input<boolean>(false);

  public readonly fieldHint: InputSignal<string | null> = input<string | null>(null);

  public readonly icon: InputSignal<IconName | null> = input<IconName | null>(null);

  public readonly inputClass: InputSignal<string | null> = input<string | null>(null);

  public readonly inputType: InputSignal<InputType> = input<InputType>(InputTypeEnum.TEXT);

  public readonly inputPlaceholder: InputSignal<string | null> = input<string | null>(null);

  public readonly hasInputAction: InputSignal<boolean> = input<boolean>(false);

  public readonly inputActionIcon: InputSignal<IconName | null> = input<IconName | null>(null);

  public readonly isTextareaField: InputSignal<boolean> = input<boolean>(false);

  public readonly textareaRows: InputSignal<number> = input<number>(
    Constants.DEFAULT_TEXTAREA_ROWS,
  );

  public readonly isCompact: InputSignal<boolean> = input<boolean>(false);

  public readonly isReadonly: InputSignal<boolean> = input<boolean>(false);

  public readonly trailingIcon: InputSignal<IconName | null> = input<IconName | null>(null);

  public readonly characterLimit: InputSignal<number | null> = input<number | null>(null);

  public readonly inputActionEmiter: OutputEmitterRef<void> = output();

  public readonly additionalFieldAction: OutputEmitterRef<void> = output();

  public readonly visibleErrors: Signal<readonly ValidationError.WithOptionalFieldTree[]> =
    computed(() => (this.touched() || this.dirty() ? this.errors() : []));

  public readonly isInputInvalid: Signal<boolean> = computed(
    () => this.visibleErrors().length > Constants.ZERO,
  );

  public readonly isLimitExceeded: Signal<boolean> = computed(() => {
    const characterLimit: number | null = this.characterLimit();
    return characterLimit !== null && this.value().length > characterLimit;
  });

  public onInput(event: Event): void {
    const input: HTMLInputElement | HTMLTextAreaElement = event.target as
      | HTMLInputElement
      | HTMLTextAreaElement;
    this.value.set(input.value);
  }

  public onHandleInputAction(): void {
    this.inputActionEmiter.emit();
  }

  public onAdditionalFieldAction(): void {
    this.additionalFieldAction.emit();
  }
}
