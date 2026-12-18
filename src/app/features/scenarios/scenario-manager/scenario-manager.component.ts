import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PwaModalComponent } from 'pwa-ui-core/components';
import { PwaToastService } from 'pwa-ui-core/services';
import { ScenarioService } from '../../../core';
import { CurrencyFormatPipe } from '../../../shared';

@Component({
  selector: 'app-scenario-manager',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, PwaModalComponent, CurrencyFormatPipe],
  templateUrl: './scenario-manager.component.html',
  styleUrl: './scenario-manager.component.css',
})
export class ScenarioManagerComponent {
  public readonly scenarioService = inject(ScenarioService);
  private readonly toastService = inject(PwaToastService);

  public readonly scenariosWithResults = this.scenarioService.scenariosWithResults;
  public readonly activeId = this.scenarioService.activeScenarioId;
  public readonly activeScenario = this.scenarioService.activeScenario;

  public readonly isRenaming = signal<boolean>(false);
  public readonly showBackupMenu = signal<boolean>(false);
  public readonly confirmModalMode = signal<'delete' | 'reset' | null>(null);
  public renameInput = '';

  public addNewScenario(): void {
    this.scenarioService.addScenario();
  }

  public duplicateCurrent(): void {
    this.scenarioService.duplicateScenario(this.activeId());
  }

  public startRename(): void {
    this.renameInput = this.activeScenario().name;
    this.isRenaming.set(true);
  }

  public saveRename(): void {
    if (this.renameInput.trim()) {
      this.scenarioService.renameScenario(this.activeId(), this.renameInput.trim());
    }
    this.isRenaming.set(false);
  }

  public deleteCurrent(): void {
    this.confirmModalMode.set('delete');
  }

  public toggleBackupMenu(): void {
    this.showBackupMenu.update((v) => !v);
  }

  public exportData(): void {
    const jsonStr = this.scenarioService.exportScenariosJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hipotecas-escenarios-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  public onFileImport(event: Event): void {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        if (text) {
          const success = this.scenarioService.importScenariosJson(text);
          if (success) {
            this.toastService.success('Escenarios importados', 'Los escenarios se han cargado con éxito.');
          } else {
            this.toastService.error('Formato no válido', 'El archivo JSON seleccionado no contiene escenarios válidos.');
          }
        }
      };
      reader.readAsText(file);
    }
    target.value = '';
  }

  public resetAll(): void {
    this.confirmModalMode.set('reset');
  }

  public closeConfirmModal(): void {
    this.confirmModalMode.set(null);
  }

  public confirmModalAction(): void {
    const mode = this.confirmModalMode();
    this.confirmModalMode.set(null);

    if (mode === 'delete') {
      const deletedName = this.activeScenario().name;
      this.scenarioService.deleteScenario(this.activeId());
      this.toastService.info('Escenario eliminado', `Se ha eliminado "${deletedName}".`);
    } else if (mode === 'reset') {
      this.scenarioService.resetAllToDefaults();
      this.showBackupMenu.set(false);
      this.toastService.success(
        'Escenarios restablecidos',
        'Se han restaurado los valores iniciales (Piso A y Piso B).'
      );
    }
  }
}

