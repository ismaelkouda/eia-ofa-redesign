import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-objective-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './objectives-card.component.html',
  styleUrls: ['./objectives-card.component.scss'],
})
export class ObjectiveCardComponent {
  @Input() showViewButton: boolean = false;
  @Output() view = new EventEmitter<void>();
  @Input() objective!: {
    name: string;
    description: string;
    deadline: string;
    status: string;
  };

  public onView() {}
}
