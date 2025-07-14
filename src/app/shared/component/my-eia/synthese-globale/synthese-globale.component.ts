import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { StorageService } from 'src/app/core/services/storage.service';

@Component({
  selector: 'app-synthese-globale',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './synthese-globale.component.html',
  styleUrls: ['./synthese-globale.component.scss'],
})
export class SyntheseGlobaleComponent implements OnInit {
  @Input() evaluation: any;
  mode: 'agent-only' | 'all' = 'all';
  activeAccordion: string = 'n1';
  isLoadingSynthese = false;
  syntheseData: any = null;

  constructor(private router: Router, private apiVariationsUseCases: ApiVariationsUseCases, private storageService: StorageService) {}

  ngOnInit(): void {
    const currentRoute = this.router.url;
    const isAgentOnly =
      currentRoute.includes('/halfway-campaign/eia/auto-evaluation') ||
      currentRoute.includes('/final-campaign/eia/auto-evaluation');
    if (isAgentOnly) {
      this.mode = 'agent-only';
      this.activeAccordion = 'agent';
    }
    this.loadGlobalSynthese();
  }

  loadGlobalSynthese() {
    this.isLoadingSynthese = true;
    const employeeId = this.evaluation?.agent?.employeeId || this.evaluation?.agent?.id || this.evaluation?.agent?.matricule;
    const typeSheet = 'submitted'; // ou 'normal' selon le contexte
    if (employeeId) {
      this.apiVariationsUseCases.getGlobalSynthese(employeeId, typeSheet).subscribe({
        next: (data) => {
          this.syntheseData = data;
          this.isLoadingSynthese = false;
        },
        error: () => {
          this.isLoadingSynthese = false;
        }
      });
    } else {
      this.isLoadingSynthese = false;
    }
  }

  openAccordion(section: string) {
    this.activeAccordion = this.activeAccordion === section ? '' : section;
  }
  
  isTextareaDisabled(section: string): boolean {
    if (this.mode === 'agent-only' && (section === 'n1' || section === 'n2')) {
      return true;
    }
    return false;
  }

  isFieldDisabled(): boolean {
    return this.mode === 'agent-only';
  }
}
