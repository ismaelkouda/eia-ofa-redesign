import { Component, EventEmitter, Input, Output, OnInit, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';

@Component({
  selector: 'app-export-objectives-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, DialogModule, ButtonModule, CheckboxModule],
  providers: [
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl }
  ],
  templateUrl: './export-objectives-modal.component.html',
  styleUrl: './export-objectives-modal.component.scss'
})
export class ExportObjectivesModalComponent implements OnInit, OnChanges {
  @Input() visible: boolean = false;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() exportConfirmed = new EventEmitter<string[]>();

  strategicAxes: any[] = [];
  selectedAxes: string[] = [];
  isLoadingAxes = false;
  selectAll = false;

  constructor(private apiVariations: ApiVariationsUseCases) {}

  ngOnInit(): void {
    console.log('🔍 ExportObjectivesModalComponent ngOnInit - visible:', this.visible);
    if (this.visible) {
      this.loadStrategicAxes();
    }
  }

  ngOnChanges(): void {
    console.log('🔍 ExportObjectivesModalComponent ngOnChanges - visible:', this.visible);
    if (this.visible) {
      this.loadStrategicAxes();
    }
  }

  private loadStrategicAxes(): void {
    this.isLoadingAxes = true;
    this.apiVariations.getAllStrategicAxis().subscribe({
      next: (response) => {
        if (response.error === false && response.data) {
          this.strategicAxes = response.data;
          console.log('Axes stratégiques chargés:', this.strategicAxes);
        }
        this.isLoadingAxes = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des axes stratégiques:', error);
        this.isLoadingAxes = false;
      }
    });
  }

  onSelectAllChange(): void {
    if (this.selectAll) {
      this.selectedAxes = this.strategicAxes.map(axis => axis.id);
    } else {
      this.selectedAxes = [];
    }
  }

  onAxisChange(axisId: string): void {
    if (this.selectedAxes.includes(axisId)) {
      this.selectedAxes = this.selectedAxes.filter(id => id !== axisId);
    } else {
      this.selectedAxes.push(axisId);
    }
    
    // Mettre à jour l'état "Tout sélectionner"
    this.selectAll = this.selectedAxes.length === this.strategicAxes.length;
  }

  onExport(): void {
    if (this.selectedAxes.length === 0) {
      alert('Veuillez sélectionner au moins un axe stratégique');
      return;
    }
    
    this.exportConfirmed.emit(this.selectedAxes);
    this.closeModal();
  }

  closeModal(): void {
    this.visible = false;
    this.visibleChange.emit(false);
    this.selectedAxes = [];
    this.selectAll = false;
  }
}
