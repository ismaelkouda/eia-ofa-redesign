import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { SplitButtonModule } from 'primeng/splitbutton';

interface ActionButton {
  label: string;
  icon: string;
  styleClass: string;
  disabled?: boolean;
  action: string;
}

@Component({
  selector: 'app-action-buttons',
  standalone: true,
  imports: [ButtonModule, CommonModule, SplitButtonModule],
  templateUrl: './action-buttons.component.html',
  styleUrls: ['./action-buttons.component.scss']
})
export class ActionButtonsComponent {
  @Input() buttons: ActionButton[] = [];
  @Output() actionTriggered = new EventEmitter<string>();
  @Input() items:  MenuItem[] = [];

  onAction(action: string) {
    this.actionTriggered.emit(action);
  }
  save(h?: string){}
}
