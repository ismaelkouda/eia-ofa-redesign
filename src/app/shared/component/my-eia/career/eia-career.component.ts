import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Career } from '@domain/models/career.model';

@Component({
  selector: 'app-eia-career',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './eia-career.component.html',
  styleUrls: ['./eia-career.component.scss']
})
export class EiaCareerComponent {
  @Input() career: Career | null = null;
  @Output() save = new EventEmitter<Career>();
  @Output() fetch = new EventEmitter<void>();


  onSave() {
    if (this.career) {
      this.save.emit(this.career);
    }
  }

  onFetch() {
    this.fetch.emit();
  }
} 