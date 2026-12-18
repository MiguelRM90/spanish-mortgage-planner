import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { NumericSliderInputComponent } from './numeric-slider-input.component';

@Component({
  standalone: true,
  imports: [NumericSliderInputComponent],
  template: `
    <app-numeric-slider-input
      label="Precio de compraventa"
      [value]="price()"
      [min]="50000"
      [max]="2000000"
      [step]="5000"
      unit="€"
      prefix="€"
      (valueChange)="price.set($event)"
    />
  `,
})
class TestHostComponent {
  price = signal(350000);
}

describe('NumericSliderInputComponent', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should initialize slider with the correct value instead of clamping to 0 or 100', () => {
    const rangeInput: HTMLInputElement | null =
      fixture.nativeElement.querySelector('input[type="range"]');
    const numberInput: HTMLInputElement | null =
      fixture.nativeElement.querySelector('input[type="number"]');

    expect(rangeInput).toBeTruthy();
    expect(numberInput).toBeTruthy();

    expect(Number(numberInput?.value)).toBe(350000);
    expect(Number(rangeInput?.value)).toBe(350000);
  });

  it('should update host price and inputs when slider is moved', () => {
    const rangeInput: HTMLInputElement =
      fixture.nativeElement.querySelector('input[type="range"]');

    rangeInput.value = '500000';
    rangeInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(host.price()).toBe(500000);
    const numberInput: HTMLInputElement =
      fixture.nativeElement.querySelector('input[type="number"]');
    expect(Number(numberInput.value)).toBe(500000);
  });

  it('should update slider when host price changes dynamically', () => {
    host.price.set(750000);
    fixture.detectChanges();

    const rangeInput: HTMLInputElement =
      fixture.nativeElement.querySelector('input[type="range"]');
    const numberInput: HTMLInputElement =
      fixture.nativeElement.querySelector('input[type="number"]');

    expect(Number(rangeInput.value)).toBe(750000);
    expect(Number(numberInput.value)).toBe(750000);
  });

  it('should use numeric inputmode for integer steps and decimal inputmode for fractional steps', () => {
    const intInput: HTMLInputElement =
      fixture.nativeElement.querySelector('input[type="number"]');
    expect(intInput.getAttribute('inputmode')).toBe('numeric');

    const decimalFixture = TestBed.createComponent(NumericSliderInputComponent);
    decimalFixture.componentRef.setInput('label', 'TIN anual');
    decimalFixture.componentRef.setInput('value', 2.45);
    decimalFixture.componentRef.setInput('min', 0);
    decimalFixture.componentRef.setInput('max', 8);
    decimalFixture.componentRef.setInput('step', 0.05);
    decimalFixture.detectChanges();

    const decimalInput: HTMLInputElement =
      decimalFixture.nativeElement.querySelector('input[type="number"]');
    expect(decimalInput.getAttribute('inputmode')).toBe('decimal');
  });

  it('should allow temporary empty draft while focused and clamp out-of-range value on blur', () => {
    const numberInput: HTMLInputElement =
      fixture.nativeElement.querySelector('input[type="number"]');

    numberInput.dispatchEvent(new Event('focus'));
    numberInput.value = '';
    numberInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(host.price()).toBe(350000);

    numberInput.value = '10000';
    numberInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(host.price()).toBe(350000);

    numberInput.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(host.price()).toBe(50000);
  });

  it('should toggle inline hint disclosure on click without hover-only title tooltip', () => {
    const hintFixture = TestBed.createComponent(NumericSliderInputComponent);
    hintFixture.componentRef.setInput('label', 'Precio');
    hintFixture.componentRef.setInput('value', 400000);
    hintFixture.componentRef.setInput('hint', 'Importe pactado en escritura.');
    hintFixture.detectChanges();

    const hintBtn: HTMLButtonElement | null =
      hintFixture.nativeElement.querySelector('.smp-numeric__hint-btn');
    expect(hintBtn).toBeTruthy();
    expect(hintBtn?.getAttribute('aria-expanded')).toBe('false');
    expect(hintBtn?.hasAttribute('title')).toBe(false);
    expect(hintFixture.nativeElement.querySelector('.smp-numeric__hint-text')).toBeNull();

    hintBtn?.click();
    hintFixture.detectChanges();

    expect(hintBtn?.getAttribute('aria-expanded')).toBe('true');
    const hintText = hintFixture.nativeElement.querySelector('.smp-numeric__hint-text');
    expect(hintText?.textContent).toContain('Importe pactado en escritura.');
  });
});

