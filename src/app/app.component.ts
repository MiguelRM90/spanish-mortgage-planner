import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PwaToastContainerComponent } from 'pwa-ui-core/components';
import { HeaderComponent } from './shared';
import { DashboardComponent } from './features/dashboard';

@Component({
  selector: 'app-root',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeaderComponent, DashboardComponent, PwaToastContainerComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {}
