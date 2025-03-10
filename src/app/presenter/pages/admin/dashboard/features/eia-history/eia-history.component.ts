import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';

interface EiaHistory {
  id: number;
  promotionDate: string;
  promotion: string;
  increaseDate: string;
  increaseAmount: string;
  monthlySalary: string;
  actualSalary: string;
  bonusDate: string;
  bonusRate: string;
  eiaAppreciation: string;
}

interface Campaign {
  id: number;
  name: string;
  year: number;
}

interface YearOption {
  name: string;
  value: number;
}

@Component({
  selector: 'app-eia-history',
  templateUrl: './eia-history.component.html',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, DropdownModule, 
    TableModule, TagModule, ButtonModule, InputTextModule],
  styleUrls: ['./eia-history.component.scss']
})
export class EiaHistoryComponent implements OnInit {
  // Données disponibles
  yearOptions: YearOption[] = [];
  campaignOptions: Campaign[] = [];
  historiqueRecords: EiaHistory[] = [];
  
  // Filtres sélectionnés
  selectedYear: number | null = null;
  selectedCampaign: Campaign | null = null;
  
  // Données filtrées
  filteredRecords: EiaHistory[] = [];
  
  // État de chargement
  loading: boolean = false;
  
  // Configuration de P-Table
  globalFilterFields: string[] = ['promotion', 'increaseAmount', 'monthlySalary', 'eiaAppreciation'];
  
  constructor() { }

  ngOnInit(): void {
    // Chargement des années disponibles
    const currentYear = new Date().getFullYear();
    for (let i = 0; i < 5; i++) {
      const year = currentYear - i;
      this.yearOptions.push({ name: year.toString(), value: year });
    }
    
    // Préchargement des campagnes
    this.campaignOptions = [
      { id: 1, name: 'Campagne EIA Annuelle', year: 2025 },
      { id: 2, name: 'Campagne EIA Semestrielle', year: 2025 },
      { id: 3, name: 'Campagne EIA Annuelle', year: 2024 },
      { id: 4, name: 'Campagne EIA Semestrielle', year: 2024 },
      { id: 5, name: 'Campagne EIA Annuelle', year: 2023 },
      { id: 6, name: 'Campagne EIA Semestrielle', year: 2023 }
    ];
    
    // Initialiser avec l'année actuelle
    this.selectedYear = currentYear;
    
    // Données d'exemple pour historique (plus de données pour démontrer le tableau)
    this.historiqueRecords = [
      {
        id: 1,
        promotionDate: '01/01/2025',
        promotion: 'Manager',
        increaseDate: '01/01/2025',
        increaseAmount: '500 000',
        monthlySalary: '3 500 000',
        actualSalary: '3 500 000',
        bonusDate: '01/03/2025',
        bonusRate: '5%',
        eiaAppreciation: 'EXCELLENT'
      },
      {
        id: 2,
        promotionDate: '01/07/2024',
        promotion: 'Chef de projet',
        increaseDate: '01/07/2024',
        increaseAmount: '500 000',
        monthlySalary: '3 500 000',
        actualSalary: '3 500 000',
        bonusDate: '01/09/2024',
        bonusRate: '4%',
        eiaAppreciation: 'BIEN'
      },
      {
        id: 3,
        promotionDate: '01/01/2024',
        promotion: 'Développeur Senior',
        increaseDate: '01/01/2024',
        increaseAmount: '500 000',
        monthlySalary: '3 500 000',
        actualSalary: '3 500 000',
        bonusDate: '01/03/2024',
        bonusRate: '3%',
        eiaAppreciation: 'MOYEN'
      }
    ];
    
    // Initialiser les données filtrées
    this.filteredRecords = [...this.historiqueRecords];
  }
  
  // Mettre à jour les options de campagne en fonction de l'année sélectionnée
  onYearChange(event: any): void {
    this.selectedCampaign = null;
    this.applyFilters();
  }
  
  // Appliquer les filtres
  applyFilters(): void {
    this.loading = true;
    
    // Simuler un délai d'API
    setTimeout(() => {
      // Dans une application réelle, vous appelleriez votre API ici
      // this.loadHistoriqueFromAPI(this.selectedYear, this.selectedCampaign);
      
      // Pour l'exemple, nous filtrons simplement les données locales
      this.filteredRecords = this.historiqueRecords.filter(record => {
        // Filtrer par année si sélectionnée
        if (this.selectedYear) {
          // Logique simplifiée: vérifier si l'année dans promotionDate correspond
          const recordYear = parseInt(record.promotionDate.split('/')[2]);
          if (recordYear !== this.selectedYear) return false;
        }
        
        // Filtrer par campagne si sélectionnée
        if (this.selectedCampaign) {
          // Logique simplifiée pour l'exemple
          // Dans une vraie application, vous auriez un champ de campagne dans vos données
          return true;
        }
        
        return true;
      });
      
      this.loading = false;
    }, 500);
  }
  
  // Réinitialiser les filtres
  resetFilters(): void {
    this.selectedYear = null;
    this.selectedCampaign = null;
    this.filteredRecords = [...this.historiqueRecords];
  }
  
  // Obtenir la classe CSS pour l'appréciation EIA
  getAppreciationSeverity(appreciation: string): string {
    switch(appreciation?.toUpperCase()) {
      case 'EXCELLENT':
        return 'secondary';
      case 'BIEN':
        return 'secondary';
      case 'MOYEN':
        return 'secondary';
      case 'A AMELIORER':
        return 'secondary';
      default:
        return 'secondary';
    }
  }
  
  // Obtenir les campagnes disponibles pour l'année sélectionnée
  get filteredCampaigns(): Campaign[] {
    if (!this.selectedYear) {
      return this.campaignOptions;
    }
    return this.campaignOptions.filter(campaign => campaign.year === this.selectedYear);
  }
}