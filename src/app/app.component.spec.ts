import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render main title', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Simulador Hipoteca y Reforma');
  });

  it('should render sticky mobile summary bar and toggle collapsible form sections', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const summaryBar = compiled.querySelector('.smp-mobile-summary');
    expect(summaryBar).toBeTruthy();
    expect(summaryBar?.textContent).toContain('Cuota');
    expect(summaryBar?.textContent).toContain('Cash necesario');

    const toggleBtn = compiled.querySelector('button[aria-controls="form-panel-expenses"]') as HTMLButtonElement | null;
    const panel = compiled.querySelector('#form-panel-expenses') as HTMLElement | null;
    expect(toggleBtn).toBeTruthy();
    expect(panel).toBeTruthy();

    const initialExpanded = toggleBtn?.getAttribute('aria-expanded');
    toggleBtn?.click();
    fixture.detectChanges();

    expect(toggleBtn?.getAttribute('aria-expanded')).toBe(initialExpanded === 'true' ? 'false' : 'true');
  });
});
