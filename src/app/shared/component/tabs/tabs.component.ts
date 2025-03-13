import { Component, OnInit, ElementRef, ViewChild, AfterViewInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TabService } from '../../services/tab.service';
import { ConfirmationModalComponent } from './confirmation-modal.component';

@Component({
  selector: 'app-tabs',
  standalone: true,
  imports: [CommonModule, RouterModule, ConfirmationModalComponent],
  template: `
    <div class="tabs-container">
      <div class="tabs-wrapper">
        <ul class="nav nav-tabs" #tabsContainer>
          @for(tab of tabs; track tab.id) {
            <li class="nav-item" [class.single-tab]="tabs.length === 1">
              <a class="nav-link" [class.active]="tab.active" (click)="activateTab(tab.id)">
                <div class="tab-content">
                  <span class="tab-title">{{ tab.title }}</span>
                </div>
                @if(tab.closable) {
                  <span class="close-tab" (click)="closeTab(tab.id, $event)">&times;</span>
                }
              </a>
            </li>
          }
        </ul>

        <div class="tabs-actions">
          <button class="btn close-all-tabs"
                  title="Fermer tous les onglets (sauf Tableau de bord)"
                  (click)="showCloseAllModal()">
            <i class="fa fa-times"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Modal de confirmation -->
    <app-confirmation-modal
      [isOpen]="isModalOpen"
      [title]="'Fermer les onglets'"
      [message]="'Tous les onglets ouverts seront fermés. Les données non enregistrées seront perdues.'"
      [confirmText]="'Fermer les onglets'"
      [cancelText]="'Annuler'"
      (confirm)="confirmCloseAllTabs()"
      (cancel)="cancelCloseAllTabs()">
    </app-confirmation-modal>
  `,
  styles: [`
    .tabs-container {
      position: relative;
      width: 100%;
      padding-top: 6px;
    }

    .tabs-wrapper {
      display: flex;
      align-items: center;
      position: relative;
      width: 100%;
    }

    .nav-tabs {
      display: flex;
      flex-wrap: nowrap;
      margin-bottom: 0;
      padding-left: 10px;
      flex: 1;
      width: calc(100% - 40px);
      border-bottom: none; /* Suppression du séparateur */
    }

    .nav-item {
      flex: 1;
      min-width: 0;
      max-width: 300px;
    }

    .nav-item.single-tab {
      flex: 0 0 auto;
      width: 190px;
    }

    .nav-link {
      padding: 10px 15px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: pointer;
      border: 1px solid #e9ecef;
      border-bottom: none;
      border-radius: 6px 6px 0 0;
      margin-right: 3px;
      background-color: #ebeef2;
      transition: all 0.2s ease;
      height: 40px;
      overflow: hidden;
      width: 100%;
      position: relative;
      color: #495057;
      box-shadow: inset 0 -2px 3px rgba(0,0,0,0.03);
    }

    .nav-link:hover {
      background-color: #f1f3f5;
    }

    .nav-link.active {
      background-color: #fff;
      border-bottom: none;
      color: #3e6dda;
      font-weight: 500;
      height: 42px;
      margin-top: -2px;
      padding-top: 12px;
      box-shadow: 0 -2px 5px rgba(0,0,0,0.05);
      z-index: 1;
    }

    .nav-link.active::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 3px;
      background-color: #fff;
    }

    .tab-content {
      display: flex;
      align-items: center;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      max-width: calc(100% - 20px);
      min-width: 0;
    }

    .tab-title {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 0.9rem;
    }

    .close-tab {
      margin-left: 8px;
      font-size: 16px;
      line-height: 1;
      width: 18px;
      height: 18px;
      text-align: center;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      opacity: 0.6;
      transition: all 0.2s ease;
    }

    .close-tab:hover {
      color: #ff3b30;
      background-color: rgba(0,0,0,0.08);
      opacity: 1;
    }

    .tabs-actions {
      margin-left: 8px;
      margin-right: 10px;
      display: flex;
      align-items: center;
      flex-shrink: 0;
    }

    .close-all-tabs {
      padding: 4px 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      height: 32px;
      border-radius: 4px;
      transition: all 0.2s ease;
      background-color: transparent;
      border: 1px solid #e0e0e0;
      color: #666;
    }

    .close-all-tabs:hover {
      background-color: #f1f1f1;
      color: #dc3545;
      border-color: #dc3545;
    }

    /* Adapter la taille du texte en fonction du nombre d'onglets */
    @media (max-width: 768px) {
      .tab-title {
        font-size: 0.85rem;
      }

      .nav-link {
        padding: 8px 12px;
      }

      .nav-item.single-tab {
        width: 150px;
      }
    }
  `]
})
export class TabsComponent implements OnInit, AfterViewInit {
  tabs: any[] = [];
  isModalOpen: boolean = false;

  @ViewChild('tabsContainer') tabsContainer!: ElementRef;

  constructor(private tabService: TabService, private el: ElementRef) {}

  ngOnInit(): void {
    this.tabService.tabs$.subscribe(tabs => {
      this.tabs = tabs;
      setTimeout(() => this.adjustTabsAppearance(), 10);
    });
  }

  ngAfterViewInit(): void {
    this.adjustTabsAppearance();
  }

  @HostListener('window:resize')
  onResize(): void {
    this.adjustTabsAppearance();
  }

  adjustTabsAppearance(): void {
    if (!this.tabsContainer || !this.tabsContainer.nativeElement) return;

    const container = this.tabsContainer.nativeElement;
    const tabs = container.querySelectorAll('.nav-item');
    const tabCount = tabs.length;

    if (tabCount > 1) {
      let fontSize = '0.9rem';
      let padding = '10px 15px';

      if (tabCount > 5) fontSize = '0.85rem';
      if (tabCount > 10) fontSize = '0.8rem';
      if (tabCount > 15) fontSize = '0.75rem';

      if (tabCount > 5) padding = '8px 12px';
      if (tabCount > 10) padding = '6px 10px';

      tabs.forEach((tab: Element) => {
        const titleEl = tab.querySelector('.tab-title');
        const linkEl = tab.querySelector('.nav-link');

        if (titleEl) {
          (titleEl as HTMLElement).style.fontSize = fontSize;
        }

        if (linkEl) {
          (linkEl as HTMLElement).style.padding = padding;
        }
      });
    }
  }

  activateTab(id: string): void {
    this.tabService.activateTab(id);
  }

  closeTab(id: string, event: MouseEvent): void {
    event.stopPropagation();
    this.tabService.closeTab(id);
  }

  // Affiche le modal de confirmation
  showCloseAllModal(): void {
    this.isModalOpen = true;
  }

  // Confirme la fermeture de tous les onglets
  confirmCloseAllTabs(): void {
    this.tabService.closeAllTabsExceptDashboard();
    this.isModalOpen = false;
  }

  // Annule la fermeture de tous les onglets
  cancelCloseAllTabs(): void {
    this.isModalOpen = false;
  }
}