import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-window-nav-link',
  standalone: true,
  imports: [CommonModule],
  template: `
    <a
      [ngClass]="cssClasses"
      (click)="onClick($event)"
      [class.active]="isActive"
      [class.actived]="isActive"
    >
      <ng-content></ng-content>
    </a>
  `,
  styles: [`
    a {
      cursor: pointer;
      text-decoration: none;
      color: inherit;
    }
    
    a:hover {
      text-decoration: none;
    }
  `]
})
export class WindowNavLinkComponent {
  @Input() route!: string;
  @Input() cssClasses: { [key: string]: boolean } = {};
  @Input() isActive: boolean = false;
  @Output() clicked = new EventEmitter<string>();

  onClick(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    
    this.clicked.emit(this.route);
  }
} 