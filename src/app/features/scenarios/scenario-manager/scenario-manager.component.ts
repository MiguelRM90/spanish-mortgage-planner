import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PwaModalComponent } from 'pwa-ui-core/components';
import { PwaToastService, ThemeService } from 'pwa-ui-core/services';
import { MAX_SCENARIO_IMPORT_BYTES, ScenarioService } from '../../../core';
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
  private readonly themeService = inject(ThemeService);

  public readonly scenariosWithResults = this.scenarioService.scenariosWithResults;
  public readonly activeId = this.scenarioService.activeScenarioId;
  public readonly activeScenario = this.scenarioService.activeScenario;

  public readonly isRenaming = signal<boolean>(false);
  public readonly showBackupMenu = signal<boolean>(false);
  public readonly confirmModalMode = signal<'delete' | 'reset' | 'clear' | null>(null);
  public readonly modalTitle = computed(() => {
    switch (this.confirmModalMode()) {
      case 'delete':
        return 'Eliminar escenario';
      case 'reset':
        return 'Restablecer escenarios';
      case 'clear':
        return 'Borrar datos locales';
      default:
        return '';
    }
  });
  public readonly modalSubtitle = computed(() => {
    switch (this.confirmModalMode()) {
      case 'delete':
        return 'Esta acción no se puede deshacer';
      case 'reset':
        return 'Se restaurarán Piso A y Piso B predeterminados';
      case 'clear':
        return 'Privacidad local en este navegador';
      default:
        return '';
    }
  });
  public readonly modalConfirmLabel = computed(() => {
    switch (this.confirmModalMode()) {
      case 'delete':
        return 'Eliminar';
      case 'reset':
        return 'Restablecer';
      case 'clear':
        return 'Borrar datos';
      default:
        return '';
    }
  });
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
      if (file.size > MAX_SCENARIO_IMPORT_BYTES) {
        this.toastService.error(
          'Archivo demasiado grande',
          'El archivo JSON supera el tamaño máximo permitido (512 KB).'
        );
        target.value = '';
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result;
        if (typeof text === 'string' && text.length > 0) {
          const success = this.scenarioService.importScenariosJson(text);
          if (success) {
            this.toastService.success('Escenarios importados', 'Los escenarios se han cargado con éxito.');
          } else {
            this.toastService.error('Formato no válido', 'El archivo JSON seleccionado no contiene escenarios válidos.');
          }
        }
      };
      reader.onerror = () => {
        this.toastService.error('Error de lectura', 'No se pudo leer el archivo seleccionado.');
      };
      reader.readAsText(file);
    }
    target.value = '';
  }

  public resetAll(): void {
    this.confirmModalMode.set('reset');
  }

  public requestClearLocalData(): void {
    this.confirmModalMode.set('clear');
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
    } else if (mode === 'clear') {
      this.themeService.setTheme('system');
      this.scenarioService.clearLocalData();
      this.showBackupMenu.set(false);
      this.toastService.success(
        'Datos locales borrados',
        'Se han eliminado los escenarios y preferencias guardados en este navegador.'
      );
    }
  }
}

