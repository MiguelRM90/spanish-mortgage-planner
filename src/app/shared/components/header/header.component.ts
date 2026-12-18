import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PwaHeaderComponent } from 'pwa-ui-core/components';
import { PwaService } from 'pwa-ui-core/services';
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

  public installApp(): void {
    this.pwaService.promptInstall();
  }
}
