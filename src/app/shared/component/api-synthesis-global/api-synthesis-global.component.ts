import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-api-synthesis-global',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './api-synthesis-global.component.html',
  styleUrls: ['./api-synthesis-global.component.scss'],
})
export class ApiSynthesisGlobalComponent implements OnInit {
  @Input() synthesisData: any = null;
  @Input() isLoading: boolean = false;
  @Input() user: any = null;

  constructor() {}

  ngOnInit(): void {}

  // Méthodes pour extraire les données de synthèse
  getGlobalScore(): string {
    return this.synthesisData?.data?.globalScore || '—';
  }

  getMaxScore(): string {
    return this.synthesisData?.data?.maxScore || '—';
  }

  getGlobalAppreciation(): string {
    return this.synthesisData?.data?.globalAppreciation || '—';
  }

  getObjectivesCount(): number {
    return this.synthesisData?.data?.objectives?.length || 0;
  }

  getCompletedObjectives(): number {
    return this.synthesisData?.data?.objectives?.filter((obj: any) => obj.status === 'completed').length || 0;
  }

  getCompletionRate(): number {
    const total = this.getObjectivesCount();
    const completed = this.getCompletedObjectives();
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  }

  getObjectivesByStatus(): any[] {
    const objectives = this.synthesisData?.data?.objectives || [];
    const statusCounts: { [key: string]: number } = {};
    
    objectives.forEach((obj: any) => {
      const status = obj.status || 'unknown';
      statusCounts[status] = (statusCounts[status] || 0) + 1;
    });

    return Object.entries(statusCounts).map(([status, count]) => ({
      status: this.getStatusLabel(status),
      count: count,
      percentage: this.getObjectivesCount() > 0 ? Math.round((count / this.getObjectivesCount()) * 100) : 0
    }));
  }

  getStatusLabel(status: string): string {
    const statusLabels: { [key: string]: string } = {
      'completed': 'Terminés',
      'in_progress': 'En cours',
      'pending': 'En attente',
      'cancelled': 'Annulés',
      'unknown': 'Non défini'
    };
    return statusLabels[status] || status;
  }

  getStatusClass(status: string): string {
    const statusClasses: { [key: string]: string } = {
      'completed': 'badge-success',
      'in_progress': 'badge-warning',
      'pending': 'badge-info',
      'cancelled': 'badge-danger',
      'unknown': 'badge-secondary'
    };
    return statusClasses[status] || 'badge-secondary';
  }

  getPerformanceLevel(): string {
    const rate = this.getCompletionRate();
    if (rate >= 90) return 'Exceptionnelle';
    if (rate >= 75) return 'Significative';
    if (rate >= 60) return 'Normale';
    return 'Insuffisante';
  }

  getPerformanceClass(): string {
    const level = this.getPerformanceLevel();
    const classes: { [key: string]: string } = {
      'Exceptionnelle': 'text-success',
      'Significative': 'text-primary',
      'Normale': 'text-info',
      'Insuffisante': 'text-danger'
    };
    return classes[level] || 'text-muted';
  }

  hasData(): boolean {
    return this.synthesisData && this.synthesisData.data;
  }
}
