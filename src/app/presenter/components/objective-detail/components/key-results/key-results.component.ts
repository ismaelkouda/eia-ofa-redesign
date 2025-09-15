import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-key-results',
  templateUrl: './key-results.component.html',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  styleUrls: ['./key-results.component.scss'],
})
export class KeyResultsComponent implements OnInit, OnChanges {
  @Input() mode: 'view' | 'create' | 'edit' | 'comment' | 'fixAll' | 'fix' | 'accept' | 'approve' | 'validateReview' = 'view';
  @Input() okr: any[] = [];
  keyResults: { value: string; uniqId?: string; name?: string }[] = [];
  maxKeyResults = 5;

  get isAcceptMode(): boolean {
    return this.mode === 'accept';
  }

  get isDisabledMode(): boolean {
    return this.isViewMode || this.isAcceptMode;
  }

  ngOnInit(): void {
    this.initializeKeyResults();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['okr'] && changes['okr'].currentValue) {
      this.initializeKeyResults();
    }
  }

  private initializeKeyResults(): void {
    if (this.okr && this.okr.length > 0) {
      this.keyResults = this.okr.map(kr => ({
        value: kr.name || '',
        uniqId: kr.uniqId,
        name: kr.name
      }));
    } else {
      this.keyResults = [];
    }
  }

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
