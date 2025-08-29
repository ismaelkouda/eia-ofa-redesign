import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { TableModule } from 'primeng/table';
import { TabViewModule } from 'primeng/tabview';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { FilterComponent } from '@components/filter/filter.component';
import { FilterItem } from '@core/interfaces/filter';

// Interfaces pour les relances
interface Reminder {
  id: number;
  recipientMatricule: string;
  recipientName: string;
  entityName: string;
  reminderType: string;
  status: string;
  reminderDate: string;
  reminderCount: number;
}

interface EntityReminder {
  id: number;
  entityName: string;
  entityType: string;
  reminderCount: number;
  pendingCount: number;
  completedCount: number;
  lastReminderDate: string;
}

interface TypeReminder {
  id: number;
  reminderType: string;
  description: string;
  totalCount: number;
  pendingCount: number;
  completedCount: number;
  completionRate: number;
}

interface ReminderHistory {
  id: number;
  date: string;
  type: string;
  method: string;
  recipient: string;
  status: string;
  comment: string;
}

@Component({
  selector: 'app-reminders',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    TabViewModule,
    ButtonModule,
    TooltipModule,
    FilterComponent
  ],
  templateUrl: './reminders.component.html',
  styleUrls: ['./reminders.component.scss']
})
export class RemindersComponent implements OnInit {
  @ViewChild('dt') dt: any;
  
  // Propriétés pour les onglets
  activeTabIndex = 0;
  
  // Données des tableaux
  remindersData: Reminder[] = [];
  entityRemindersData: EntityReminder[] = [];
  typeRemindersData: TypeReminder[] = [];
  
  // Propriétés pour les modals
  selectedReminder: Reminder | null = null;
  reminderHistory: ReminderHistory[] = [];
  
  // Propriétés pour les tableaux PrimeNG
  loading = false;
  globalFilter = '';
  
  // Filtres
  filterItems: FilterItem[] = [];
  
  // Statistiques
  totalReminders = 0;
  pendingReminders = 0;
  completedReminders = 0;
  overdueReminders = 0;
  completionRate = 0;

  constructor(private titleService: Title) { }

  ngOnInit(): void {
    this.titleService.setTitle('Relances - Reporting PVCH');
    this.initializeFilterItems();
    this.loadMockData();
    this.calculateStatistics();
  }

  private initializeFilterItems(): void {
    this.filterItems = [
      {
        col: 2,
        data: [
          { label: 'Tous', value: '' },
          { label: 'En attente', value: 'pending' },
          { label: 'Traité', value: 'completed' },
          { label: 'En retard', value: 'overdue' }
        ],
        type: 'dropdown',
        placeholder: 'Choisir un statut...',
        labelText: 'Statut',
        value: ''
      },
      {
        col: 2,
        data: [
          { label: 'Tous', value: '' },
          { label: 'EIA', value: 'eia' },
          { label: 'API', value: 'api' },
          { label: 'Objectifs', value: 'objectives' }
        ],
        type: 'dropdown',
        placeholder: 'Choisir un type...',
        labelText: 'Type de relance',
        value: ''
      },
      {
        col: 3,
        data: null,
        type: 'input',
        placeholder: 'Rechercher par entité...',
        labelText: 'Entité',
        value: ''
      }
    ];
  }

  private loadMockData(): void {
    // Données de test pour les relances
    this.remindersData = [
      {
        id: 1,
        recipientMatricule: 'M001',
        recipientName: 'Jean Dupont',
        entityName: 'Direction RH',
        reminderType: 'eia',
        status: 'pending',
        reminderDate: '2024-01-15',
        reminderCount: 2
      },
      {
        id: 2,
        recipientMatricule: 'M002',
        recipientName: 'Marie Martin',
        entityName: 'Service Formation',
        reminderType: 'api',
        status: 'completed',
        reminderDate: '2024-01-10',
        reminderCount: 1
      }
    ];

    // Données de test pour les entités
    this.entityRemindersData = [
      {
        id: 1,
        entityName: 'Direction RH',
        entityType: 'direction',
        reminderCount: 5,
        pendingCount: 3,
        completedCount: 2,
        lastReminderDate: '2024-01-15'
      }
    ];

    // Données de test pour les types
    this.typeRemindersData = [
      {
        id: 1,
        reminderType: 'eia',
        description: 'Évaluations Individuelles Annuelles',
        totalCount: 10,
        pendingCount: 6,
        completedCount: 4,
        completionRate: 40
      }
    ];
  }

  private calculateStatistics(): void {
    this.totalReminders = this.remindersData.length;
    this.pendingReminders = this.remindersData.filter(r => r.status === 'pending').length;
    this.completedReminders = this.remindersData.filter(r => r.status === 'completed').length;
    this.overdueReminders = this.remindersData.filter(r => r.status === 'overdue').length;
    this.completionRate = this.totalReminders > 0 ? Math.round((this.completedReminders / this.totalReminders) * 100) : 0;
  }

  // Méthodes pour les filtres
  onFilter(): void {
    console.log('Filtre appliqué');
    // Logique de filtrage à implémenter
  }

  // Méthodes pour les actions
  exportReport(): void {
    console.log('Export du rapport');
    // Logique d'export à implémenter
  }

  refreshData(): void {
    this.loading = true;
    setTimeout(() => {
      this.loadMockData();
      this.calculateStatistics();
      this.loading = false;
    }, 1000);
  }

  // Méthodes pour les relances
  viewReminderDetails(reminder: Reminder): void {
    this.selectedReminder = reminder;
    this.loadReminderHistory(reminder.id);
    // Ouvrir le modal
    const modal = document.getElementById('reminderDetailsModal');
    if (modal) {
      // Utiliser Bootstrap pour ouvrir le modal
      (window as any).bootstrap.Modal.getOrCreateInstance(modal).show();
    }
  }

  sendReminder(reminder: Reminder): void {
    console.log('Envoi de relance pour:', reminder.recipientName);
    // Logique d'envoi de relance à implémenter
  }

  // Méthodes pour les entités
  viewEntityReminders(entity: EntityReminder): void {
    console.log('Voir les relances de l\'entité:', entity.entityName);
    // Logique à implémenter
  }

  // Méthodes pour les types
  viewTypeReminders(type: TypeReminder): void {
    console.log('Voir les relances du type:', type.reminderType);
    // Logique à implémenter
  }

  // Méthodes utilitaires
  private loadReminderHistory(reminderId: number): void {
    // Charger l'historique des relances
    this.reminderHistory = [
      {
        id: 1,
        date: '2024-01-15 10:00:00',
        type: 'Email',
        method: 'email',
        recipient: 'jean.dupont@example.com',
        status: 'sent',
        comment: 'Relance envoyée par email'
      },
      {
        id: 2,
        date: '2024-01-10 14:30:00',
        type: 'SMS',
        method: 'sms',
        recipient: '+33123456789',
        status: 'delivered',
        comment: 'Relance envoyée par SMS'
      }
    ];
  }

  // Méthodes pour les labels et classes CSS
  getReminderTypeLabel(type: string): string {
    const labels: { [key: string]: string } = {
      'eia': 'EIA',
      'api': 'API',
      'objectives': 'Objectifs'
    };
    return labels[type] || type;
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'pending': 'En attente',
      'completed': 'Traité',
      'overdue': 'En retard',
      'sent': 'Envoyé',
      'delivered': 'Livré'
    };
    return labels[status] || status;
  }

  getStatusBadgeClass(status: string): string {
    const classes: { [key: string]: string } = {
      'pending': 'bg-warning',
      'completed': 'bg-success',
      'overdue': 'bg-danger',
      'sent': 'bg-info',
      'delivered': 'bg-success'
    };
    return classes[status] || 'bg-secondary';
  }

  getReminderCountBadgeClass(count: number): string {
    if (count === 0) return 'bg-success';
    if (count <= 2) return 'bg-warning';
    return 'bg-danger';
  }

  getEntityTypeLabel(type: string): string {
    const labels: { [key: string]: string } = {
      'direction': 'Direction',
      'structure': 'Structure',
      'service': 'Service'
    };
    return labels[type] || type;
  }
}
