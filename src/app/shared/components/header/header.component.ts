import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PwaHeaderComponent } from 'pwa-ui-core/components';
import { PwaService, ThemeService } from 'pwa-ui-core/services';
import { ScenarioService } from '../../../core';

@Component({
  selector: 'app-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PwaHeaderComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
})
export class HeaderComponent {
  public readonly pwaService = inject(PwaService);
  public readonly scenarioService = inject(ScenarioService);
  public readonly themeService = inject(ThemeService);

  public installApp(): void {
    this.pwaService.promptInstall();
  }

  public toggleTheme(): void {
    const nextIsDark = !this.themeService.isDark();
    const systemPrefersDark =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-color-scheme: dark)').matches
        : false;

    if (nextIsDark === systemPrefersDark) {
      this.themeService.setTheme('system');
    } else {
      this.themeService.setTheme(nextIsDark ? 'dark' : 'light');
    }
  }
}
