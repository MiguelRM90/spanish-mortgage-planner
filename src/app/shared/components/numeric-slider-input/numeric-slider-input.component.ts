import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-numeric-slider-input',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './numeric-slider-input.component.html',
  styleUrl: './numeric-slider-input.component.css',
})
export class NumericSliderInputComponent {
  private static nextId = 0;

  public readonly inputId = `smp-numeric-${++NumericSliderInputComponent.nextId}`;
  public readonly hintId = `${this.inputId}-hint`;

  public readonly label = input.required<string>();
  public readonly value = input.required<number>();
  public readonly min = input<number>(0);
  public readonly max = input<number>(1000000);
  public readonly step = input<number>(1);
  public readonly unit = input<string>('');
  public readonly prefix = input<string>('');
  public readonly suffix = input<string>('');
  public readonly hint = input<string>('');
  public readonly showSlider = input<boolean>(true);
  public readonly inputMode = input<'auto' | 'numeric' | 'decimal'>('auto');
  public readonly locale = input<string>('es-ES');

  public readonly valueChange = output<number>();

  public readonly isFocused = signal(false);
  public readonly draftValue = signal('');
  public readonly isHintOpen = signal(false);

  public readonly resolvedInputMode = computed<'numeric' | 'decimal'>(() => {
    const mode = this.inputMode();
    if (mode !== 'auto') {
      return mode;
    }
    return Number.isInteger(this.step()) ? 'numeric' : 'decimal';
  });

  public readonly formattedDisplay = computed(() => {
    const val = this.value() || 0;
    if (this.unit() === '€') {
      return new Intl.NumberFormat(this.locale(), {
        style: 'currency',
        currency: 'EUR',
        maximumFractionDigits: 0,
      }).format(val);
    }
    if (this.unit() === '%') {
      return `${val.toFixed(2)} %`;
    }
    return this.unit() ? `${val} ${this.unit()}` : `${val}`;
  });

  public readonly minDisplay = computed(() =>
    this.unit() === '€'
      ? `${this.min().toLocaleString(this.locale())} €`
      : `${this.min()} ${this.unit()}`.trim(),
  );

  public readonly maxDisplay = computed(() =>
    this.unit() === '€'
      ? `${this.max().toLocaleString(this.locale())} €`
      : `${this.max()} ${this.unit()}`.trim(),
  );

  public toggleHint(): void {
    this.isHintOpen.update((open) => !open);
  }

  public onInputFocus(event: FocusEvent): void {
    this.isFocused.set(true);
    this.draftValue.set(String(this.value()));
    const target = event.target as HTMLInputElement;
    target.select?.();
  }

  public onNumberInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    this.draftValue.set(raw);

    if (raw.trim() === '') {
      return;
    }

    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed >= this.min() && parsed <= this.max()) {
      this.valueChange.emit(parsed);
    }
  }

  public commitDraft(): void {
    const raw = this.draftValue().trim();
    this.isFocused.set(false);

    if (raw === '') {
      return;
    }

    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) {
      return;
    }

    const clamped = this.roundToStepPrecision(Math.min(this.max(), Math.max(this.min(), parsed)));
    if (clamped !== this.value()) {
      this.valueChange.emit(clamped);
    }
  }

  public onEnterKey(event: Event): void {
    this.commitDraft();
    (event.target as HTMLInputElement).blur();
  }

  public onSliderInput(event: Event): void {
    const parsed = Number((event.target as HTMLInputElement).value);
    if (Number.isFinite(parsed)) {
      this.isFocused.set(false);
      this.valueChange.emit(parsed);
    }
  }

  private roundToStepPrecision(val: number): number {
    const stepStr = String(this.step());
    const dotIndex = stepStr.indexOf('.');
    if (dotIndex === -1) {
      return Math.round(val);
    }
    const decimals = stepStr.length - dotIndex - 1;
    const factor = Math.pow(10, decimals);
    return Math.round(val * factor) / factor;
  }
}
