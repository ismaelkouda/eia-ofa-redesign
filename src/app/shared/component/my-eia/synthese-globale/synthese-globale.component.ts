import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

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

  constructor(private router: Router) {}

  ngOnInit(): void {
    const currentRoute = this.router.url;

    const isAgentOnly =
      currentRoute.includes('/halfway-campaign/eia/auto-evaluation') ||
      currentRoute.includes('/final-campaign/eia/auto-evaluation');

    if (isAgentOnly) {
      this.mode = 'agent-only';
      this.activeAccordion = 'agent';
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
