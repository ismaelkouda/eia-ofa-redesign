import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-key-results',
  templateUrl: './key-results.component.html',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  styleUrls: ['./key-results.component.scss'],
})
export class KeyResultsComponent {
  @Input() mode: 'view' | 'create' = 'view';
  keyResults: { value: string }[] = [];
  maxKeyResults = 5;

  addKeyResult() {
    if (this.keyResults.length < this.maxKeyResults) {
      this.keyResults.push({ value: '' });
    }
  }

  removeKeyResult(index: number) {
    this.keyResults.splice(index, 1);
  }

  get isViewMode(): boolean {
    return this.mode === 'view';
  }
}
