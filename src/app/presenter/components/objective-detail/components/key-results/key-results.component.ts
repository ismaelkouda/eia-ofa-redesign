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
  @Input() mode: 'view' | 'create' | 'edit' | 'comment' | 'fixAll' | 'fix' | 'accept' | 'approve' | 'validateReview' | 'define-achievements' = 'view';
  @Input() okr: any[] = [];
  @Input() quarter: string = 'q1';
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

  get isDefineAchievementsMode(): boolean {
    return this.mode === 'define-achievements';
  }

  getAchievementDate(okr: any): string | null {
    if (!okr || this.mode !== 'define-achievements') return null;
    
    const quarterFieldMap: { [key: string]: string } = {
      'q1': 'achievementOneAt',
      'q2': 'achievementTwoAt', 
      'q3': 'achievementThreeAt',
      'q4': 'achievementFourAt'
    };
    
    const dateField = quarterFieldMap[this.quarter];
    return okr[dateField] || null;
  }

  formatAchievementDate(dateString: string): string {
    if (!dateString) return '';
    
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return dateString;
    }
  }
}
