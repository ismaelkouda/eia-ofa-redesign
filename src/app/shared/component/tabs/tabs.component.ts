import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TabService } from '../../services/tab.service';
import { SvgIconComponent } from '../svg-icon/svg-icon.component';
import { FeathericonComponent } from '../feathericon/feathericon.component';

@Component({
  selector: 'app-tabs',
  standalone: true,
  imports: [CommonModule, RouterModule, SvgIconComponent, FeathericonComponent],
  template: `
    <div class="tabs-container">
      <ul class="nav nav-tabs">
        @for(tab of tabs; track tab.id) {
          <li class="nav-item">
            <a class="nav-link" [class.active]="tab.active" (click)="activateTab(tab.id)">
              <div class="tab-content">
                @if(tab.icon) {
                  <app-svg-icon [icon]="tab.icon"></app-svg-icon>
                }
                <span class="tab-title">{{ tab.title }}</span>
              </div>
              @if(tab.closable) {
                <span class="close-tab" (click)="closeTab(tab.id, $event)">&times;</span>
              }
            </a>
          </li>
        }
      </ul>
    </div>
  `,
  styles: [`
    .tabs-container {
      background-color: #f5f5f5;
      border-bottom: 1px solid #ddd;
    }
    .nav-tabs {
      display: flex;
      overflow-x: auto;
      white-space: nowrap;
      margin-bottom: 0;
    }
    .nav-link {
      padding: 0.5rem 1rem;
      display: flex;
      align-items: center;
      cursor: pointer;
    }
    .close-tab {
      margin-left: 8px;
      font-size: 1.2rem;
      line-height: 1;
    }
    .close-tab:hover {
      color: red;
    }
  `]
})
export class TabsComponent implements OnInit {
  tabs: any[] = [];

  constructor(private tabService: TabService) {}

  ngOnInit(): void {
    this.tabService.tabs$.subscribe(tabs => {
      this.tabs = tabs;
    });
  }

  activateTab(id: string): void {
    this.tabService.activateTab(id);
  }

  closeTab(id: string, event: MouseEvent): void {
    event.stopPropagation(); // Empêcher le clic de propager à l'élément parent
    this.tabService.closeTab(id);
  }
}