import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { CalendarModule } from 'primeng/calendar';
import { ButtonModule } from 'primeng/button';
import { ChipModule } from 'primeng/chip';
import { InterviewEvent, MOCK_CALENDAR_INTERVIEWS } from '@mock/calendar-interviews.mock';

@Component({
  selector: 'app-calendar-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, DialogModule, CalendarModule, ButtonModule, ChipModule],
  template: `
    <p-dialog
      [visible]="visible"
      [modal]="true"
      [closable]="false"
      [draggable]="false"
      [resizable]="false"
      [header]="context === 'eia' ? 'Mon Calendrier EIA' : 'Mon Calendrier'"
      styleClass="calendar-modal"
      [style]="{ width: '80vw', maxWidth: '1000px' }"
    >
      <div class="calendar-container">
        <div class="calendar-section">
          <p-calendar
            [(ngModel)]="selectedDate"
            [inline]="true"
            [showWeek]="true"
            dateFormat="dd/mm/yy"
            (onSelect)="onDateSelect($event)"
          >
            <ng-template pTemplate="date" let-date let-today="today" let-selected="selected">
              <span
                class="custom-day"
                [class.today]="today"
                [class.selected]="selected"
                [class.has-interview]="hasInterviewOnDate(date)"
                [class.multiple-interviews]="getInterviewCountForDate(date) > 1"
              >
                {{ date.day }}
              </span>
            </ng-template>
          </p-calendar>

          <div class="calendar-legend-inline">
            <div class="legend-items-inline">
              <div class="legend-item-inline">
                <div class="legend-color-inline has-interview"></div>
                <span>{{ context === 'eia' ? 'Entretien EIA planifié' : 'Entretien planifié' }}</span>
              </div>
              <div class="legend-item-inline">
                <div class="legend-color-inline multiple"></div>
                <span>Plusieurs entretiens</span>
              </div>
            </div>
          </div>
        </div>

        <div class="interviews-section">
          <h2>
            @if (selectedDate) {
              {{ context === 'eia' ? 'Entretiens EIA' : 'Entretiens' }} du {{ selectedDate | date: 'dd/MM/yyyy' }}
              @if (getFilteredInterviews().length > 1) {
                <span class="interview-count-badge">[{{ getFilteredInterviews().length }}]</span>
              }
            } @else {
              {{ context === 'eia' ? 'Tous les entretiens EIA planifiés' : 'Tous les entretiens planifiés' }}
              <span class="interview-count-badge">{{ interviews.length }}</span>
            }
          </h2>
          <div class="interviews-list">
            @for (interview of getFilteredInterviews(); track interview.id) {
              <div class="interview-card">
                <div class="interview-header">
                  <div class="interview-time">
                    <i class="pi pi-clock"></i>
                    {{ interview.date | date: 'dd/MM/yyyy' }} à {{ interview.time }}
                  </div>
                  <p-chip [label]="context === 'eia' ? 'EIA Planifié' : 'Planifié'" styleClass="p-chip-warning" />
                </div>

                <div class="interview-content">
                  <h4>{{ interview.employee.fullName }}</h4>
                  <p><strong>Matricule:</strong> {{ interview.id }}</p>
                  <p><strong>Poste:</strong> {{ interview.employee.poste }}</p>
                  <p><strong>Structure:</strong> {{ interview.employee.structure }}</p>
                  @if (interview.location) {
                    <p><strong>Lieu:</strong> {{ interview.location }}</p>
                  }
                </div>
              </div>
            } @empty {
              <div class="no-interviews">
                <i class="pi pi-calendar-times"></i>
                <p>{{ context === 'eia' ? 'Aucun entretien EIA planifié pour cette date' : 'Aucun entretien planifié pour cette date' }}</p>
              </div>
            }
          </div>
        </div>
      </div>

      <ng-template pTemplate="footer">
        <p-button
          label="Fermer"
          icon="pi pi-times"
          severity="secondary"
          outlined
          (click)="onClose()"
        />
      </ng-template>
    </p-dialog>
  `,
  styleUrl: './calendar-modal.component.scss',
})
export class CalendarModalComponent {
  @Input() visible = false;
  @Output() close = new EventEmitter<void>();
  @Input() interviews: InterviewEvent[] = [];
  @Input() context: 'api' | 'eia' = 'api'; // Nouveau paramètre pour distinguer le contexte
  selectedDate: Date | null = null;

  onClose() {
    this.selectedDate = null; // Reset de la date sélectionnée
    this.close.emit();
  }

  onDateSelect(date: Date) {
    this.selectedDate = date;
  }

  hasInterviewOnDate(date: any): boolean {
    const checkDate = new Date(date.year, date.month, date.day);
    return this.interviews.some(
      (interview) => interview.date.toDateString() === checkDate.toDateString(),
    );
  }

  getInterviewCountForDate(date: any): number {
    const checkDate = new Date(date.year, date.month, date.day);
    return this.interviews.filter(
      (interview) => interview.date.toDateString() === checkDate.toDateString(),
    ).length;
  }

  getFilteredInterviews(): InterviewEvent[] {
    if (!this.selectedDate) {
      return this.interviews;
    }

    return this.interviews.filter(
      (interview) => interview.date.toDateString() === this.selectedDate!.toDateString(),
    );
  }

  getTypeLabel(type: string): string {
    const labels: { [key: string]: string } = {
      entretien_annuel: 'Entretien Annuel',
      suivi_objectifs: 'Suivi des Objectifs',
      evaluation_mi_parcours: 'Évaluation Mi-Parcours',
      evaluation_finale: 'Évaluation Finale',
    };
    return labels[type] || type;
  }
}
