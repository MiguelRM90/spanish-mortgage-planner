import { TestBed } from '@angular/core/testing';
import { ThemeService } from 'pwa-ui-core/services';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    localStorage.removeItem('pwa_ui_theme');
    await TestBed.configureTestingModule({
      imports: [AppComponent],
    }).compileComponents();
  });

  afterEach(() => {
    localStorage.removeItem('pwa_ui_theme');
    document.documentElement.classList.remove('dark', 'light');
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.style.colorScheme = '';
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

  it('should mount pwa-toast-container and accessible tablist navigation', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('pwa-toast-container')).toBeTruthy();

    const tablist = compiled.querySelector('[role="tablist"]');
    const tabs = Array.from(compiled.querySelectorAll('[role="tab"]')) as HTMLButtonElement[];
    expect(tablist).toBeTruthy();
    expect(tabs.length).toBe(3);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(tabs[1].getAttribute('aria-selected')).toBe('false');
    expect(tabs[2].getAttribute('aria-selected')).toBe('false');
    expect(compiled.querySelector('app-scenario-manager')).toBeTruthy();
    expect(compiled.querySelector('[role="tabpanel"]')).toBeTruthy();

    tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    fixture.detectChanges();

    expect(tabs[0].getAttribute('aria-selected')).toBe('false');
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(compiled.querySelector('app-scenario-manager')).toBeNull();
    expect(compiled.querySelector('#panel-wizard[role="tabpanel"]')).toBeTruthy();

    tabs[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    fixture.detectChanges();

    expect(tabs[1].getAttribute('aria-selected')).toBe('false');
    expect(tabs[2].getAttribute('aria-selected')).toBe('true');
    expect(compiled.querySelector('app-scenario-manager')).toBeTruthy();
    expect(compiled.querySelector('#panel-market[role="tabpanel"]')).toBeTruthy();

    tabs[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    fixture.detectChanges();

    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(compiled.querySelector('#panel-wizard[role="tabpanel"]')).toBeTruthy();
  });

  it('should render header theme toggle and switch between dark and system light modes', async () => {
    const themeService = TestBed.inject(ThemeService);
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const toggleBtn = compiled.querySelector('button.smp-theme-toggle') as HTMLButtonElement | null;
    expect(toggleBtn).toBeTruthy();
    expect(themeService.isDark()).toBe(false);
    expect(toggleBtn?.getAttribute('aria-label')).toBe('Cambiar a modo oscuro');

    toggleBtn?.click();
    fixture.detectChanges();

    expect(themeService.isDark()).toBe(true);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(toggleBtn?.getAttribute('aria-label')).toBe('Cambiar a modo claro');

    toggleBtn?.click();
    fixture.detectChanges();

    expect(themeService.isDark()).toBe(false);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(themeService.mode()).toBe('system');
    expect(toggleBtn?.getAttribute('aria-label')).toBe('Cambiar a modo oscuro');
  });
});
