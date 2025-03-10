import { CommonModule, NgFor } from '@angular/common';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { PanelService } from './panel.service';
import { ActivatedRoute, Router } from '@angular/router';

export interface Panel {
  code: string;       
  nom: string;       
  totalNiveau: number;
  effectifPevu: number; 
  effectifReel: number; 
  situation: string;   
}

@Component({
  selector: 'app-panel',
  standalone: true,
  imports: [ButtonModule, NgFor, CommonModule],
  templateUrl: './panel.component.html',
  styleUrl: './panel.component.scss'
})

export class PanelComponent implements OnInit {
  panels: Panel[];
  selectedPanelIndex: number = 0;
  isLoading: boolean = true;
  @Output() panelSelected = new EventEmitter<string>();
  activePath: string = '';
  constructor(
    private panelService: PanelService, 
    private router: Router,
    private route: ActivatedRoute ) {}

  public ngOnInit(): void {
    this.loadStatisticsData();
    this.route.url.subscribe((event) => {
      this.activePath = event[0].path
    });


    this.route.queryParams.subscribe((params) => {
      const panelCode = params['panel'];
      if (panelCode && this.panels) {
        const index = this.panels.findIndex((panel) => panel.code === panelCode);
        if (index !== -1) {
          this.selectedPanelIndex = index;
        }
      }
    });
  }

  selectPanel(index: number): void {
    this.selectedPanelIndex = index;

    const selectedPanelCode = this.panels[index].code;
    this.panelSelected.emit(selectedPanelCode);

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { panel: selectedPanelCode },
      queryParamsHandling: 'merge',
    });
  }

  loadStatisticsData(): void {
    this.panelService.getHeaderStatistics().subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.panels = result.data;
          this.isLoading = false;
            this.route.queryParams.subscribe((params) => {
            const panelCode = params['panel'];
            if (panelCode) {
              const index = this.panels.findIndex((panel) => panel.code === panelCode);
              if (index !== -1) {
                this.selectedPanelIndex = index;
                this.panelSelected.emit(panelCode);
              }
            } else if (this.panels.length > 0) {
              this.selectPanel(0);
            }
          });
        }
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoading = false;
      },
    });
  }
}
