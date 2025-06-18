import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';

@Component({
  selector: 'app-planification-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  providers: [
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
  ],
  templateUrl: './planification-modal.component.html',
  styleUrls: ['./planification-modal.component.scss'],
})
export class PlanificationModalComponent {
  @Input() visible = false;
  @Input() apiNumber: string = '';
  @Output() close = new EventEmitter<void>();
  @Output() submit = new EventEmitter<string>();
  @Output() success = new EventEmitter<any>();
  @Output() error = new EventEmitter<string>();

  selectedDate: string = '';
  isLoading: boolean = false;

  constructor(private apiVariations: ApiVariationsUseCases) {}

  onSubmit() {
    if (!this.selectedDate || !this.apiNumber) {
      this.error.emit('Veuillez sélectionner une date et un API Number');
      return;
    }

    this.isLoading = true;

    const formattedDate = this.formatDateForAPI(this.selectedDate);

    this.apiVariations.scheduleAPI(this.apiNumber, formattedDate).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.success.emit(response);
        this.submit.emit(this.selectedDate);
        this.resetForm();
      },
      error: (err) => {
        this.isLoading = false;
        const errorMessage = err?.error?.message || 'Erreur lors de la planification';
        this.error.emit(errorMessage);
      }
    });
  }

  onClose() {
    this.resetForm();
    this.close.emit();
  }

  private formatDateForAPI(dateTimeString: string): string {
    const date = new Date(dateTimeString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }

  private resetForm() {
    this.selectedDate = '';
    this.isLoading = false;
  }
}
