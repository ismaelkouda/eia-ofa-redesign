import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { DomSanitizer, Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { StatBoxComponent } from 'src/app/shared/component/stat-box/stat-box.component';
import { DashboardService } from '../data-access/services/dashboard.service';
import { Dashboard } from '../data-access/interfaces/dashboard';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { DialogModule } from 'primeng/dialog';
import { StorageService } from '@core/services/storage.service';

interface Statistic {
  count: number;
  legend: string;
  cardBgColor: string;
  cardBorderColor: string;
  legendColor: string;
  countColor: string;
  icon: 'agents' | 'recruitment' | 'generalTotal' | 'hsk3' | 'hsk2' | 'dhc' | 'operationMvts' | 'commercialMvts';
  onClick?: () => void;
}


@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    DialogModule,
    StatBoxComponent,
    TranslateModule,
    NgxSkeletonLoaderModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  dashboardData: Dashboard = {
    totalSecteurs: 0,
    effectifGlobal: 0,
    effectifCO: 0,
    casEnSurEffectifs: 0,
    totalCaseVides: 0,
    totalBesoinCOAlertes: 0,
    totalOTRecrutesPourCO: 0,
    totalOTFormationsPourCO: 0
  }
  isLoading: boolean = true;
  stats: Statistic[] = [];
  lastUpdated: Date = new Date();
  displayDialog: boolean = false;
  modalHeader: string;
  iframeUrl: any | null = null;
  constructor(
    private route: ActivatedRoute, private sanitizer: DomSanitizer,
    private router: Router, private storageService: StorageService, private title: Title,
    private dashboardService: DashboardService
  ) { }

  ngOnInit() {
    this.loadDashboardDatas();

    this.route.data.subscribe(data => {
      this.title.setTitle(data['title']);
    });
  }

  private initData() {
    return [
      {
        count: this.dashboardData.totalSecteurs,
        legend: 'Secteurs',
        cardBgColor: '#e8f4fc',
        cardBorderColor: '#1976d2',
        legendColor: '#0d47a1',
        countColor: '#1976d2',
        onClick: () => this.router.navigate(['/organizational-structure/sectors']),
        icon: 'hsk2' as const
      },
      {
        count: this.dashboardData.effectifGlobal,
        legend: 'Opérateurs',
        cardBgColor: '#f3e5f5',
        cardBorderColor: '#9c27b0',
        legendColor: '#7b1fa2',
        countColor: '#9c27b0',
        onClick: () => this.router.navigate(['/human-capital-operators/agent-operators']),
        icon: 'hsk3' as const
      },
      {
        count: this.dashboardData.effectifCO,
        legend: 'Effectifs CO',
        cardBgColor: '#e0f7fa',
        cardBorderColor: '#00838f',
        legendColor: '#006064',
        countColor: '#00838f',
        onClick: () => this.router.navigate(['/human-capital-operators/state-effective-co']),
        icon: 'hsk3' as const
      },
      {
        count: this.dashboardData.casEnSurEffectifs,
        legend: 'Cas de sureffectifs',
        cardBgColor: '#fff3e0',
        cardBorderColor: '#f57c00',
        legendColor: '#e65100',
        countColor: '#f57c00',
        onClick: () => this.openDialog('cases-vides', 'Cas de sureffectifs'),
        icon: 'hsk3' as const
      },
      {
        count: this.dashboardData.totalCaseVides,
        legend: 'Cases vides',
        cardBgColor: '#f1f8e9',
        cardBorderColor: '#689f38',
        legendColor: '#33691e',
        countColor: '#689f38',
        onClick: () => this.openDialog('cases-vides', 'Cases vides'),
        icon: 'hsk3' as const
      },
      {
        count: this.dashboardData.totalBesoinCOAlertes,
        legend: 'Besoins CO alertés',
        cardBgColor: '#ede7f6',
        cardBorderColor: '#5e35b1',
        legendColor: '#311b92',
        countColor: '#5e35b1',
        onClick: () => this.openDialog('besoins-co', 'Besoins CO alertés'),
        icon: 'hsk3' as const
      },
      {
        count: this.dashboardData.totalOTRecrutesPourCO,
        legend: 'OT recrutés pour CO',
        cardBgColor: '#e8eaf6',
        cardBorderColor: '#3949ab',
        legendColor: '#1a237e',
        countColor: '#3949ab',
        onClick: () => this.openDialog('ot-recrutes', 'OT recrutés pour CO'),
        icon: 'hsk3' as const
      },
      {
        count: this.dashboardData.totalOTFormationsPourCO,
        legend: 'OT en formation pour CO',
        cardBgColor: '#ffebee',
        cardBorderColor: '#d32f2f',
        legendColor: '#b71c1c',
        countColor: '#d32f2f',
        onClick: () => this.openDialog('ot-formations', 'OT en formation pour CO'),
        icon: 'hsk3' as const
      }
    ];
  }


  private loadDashboardDatas(): void {
    this.dashboardService.loadDashboardDatas().subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.dashboardData = result.data;
          this.stats = this.initData();
          this.isLoading = false;
        }
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoading = false;
      }
    });
  }

  openDialog(categ: string, legend: string) {
    switch(categ) {
      case 'besoins-co': {
        this.displayDialog = true;
        this.modalHeader =  legend;
        this.storageService.getData('besoinsCOAlertes').then((value)=> {
          this.iframeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(value);
        });
        break;
      }
      case 'cases-vides': {
        this.displayDialog = true;
        this.modalHeader =  legend;
        this.storageService.getData('effectifsDesCases').then((value)=> {
          this.iframeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(value);
        });
        break;
      }
      case 'ot-recrutes': {
        this.displayDialog = true;
        this.modalHeader =  legend;
        this.storageService.getData('suiviDossierFormationsUrl').then((value)=> {
          this.iframeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(value);
        });
        break;
      }
      case 'ot-formations': {
        this.displayDialog = true;
        this.modalHeader =  legend;
        this.storageService.getData('suiviDossierFormationsUrl').then((value)=> {
          this.iframeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(value);
        });
        break;
      }
    }
  }

  closeDialog() {
    this.displayDialog = false;
  }
}
