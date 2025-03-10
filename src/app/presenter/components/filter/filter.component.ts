import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { InputTypeComponent } from './input-type/input-type.component';

@Component({
  selector: 'app-filter',
  standalone: true,
  templateUrl: './filter.component.html',
  imports: [
    DropdownModule,
    InputTextModule,
    ButtonModule,
    InputTypeComponent
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['./filter.component.scss']
})
export class FilterComponent implements OnInit {
  @Input() items: any[] = [];
  @Output() actionTriggered = new EventEmitter<void>();

  onAction() {
    this.actionTriggered.emit();
  }

  constructor() { }

  ngOnInit() { }

}
