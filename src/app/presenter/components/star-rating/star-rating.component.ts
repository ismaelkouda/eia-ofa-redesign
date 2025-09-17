import { Component, Input, Output, EventEmitter, forwardRef, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-star-rating',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="star-rating">
      <label *ngIf="label" class="star-rating-label">{{ label }}</label>
      <div class="stars">
        <span 
          *ngFor="let star of stars; let i = index" 
          class="star" 
          [class.star-filled]="i < value"
          [class.star-empty]="i >= value"
          (click)="onStarClick(i + 1)"
          [class.disabled]="disabled"
        >★</span>
      </div>
      <span *ngIf="showValue" class="star-value">{{ value }}/{{ maxStars }}</span>
    </div>
  `,
  styles: [`
    .star-rating {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    
    .star-rating-label {
      font-weight: 500;
      color: #374151;
      font-size: 0.875rem;
    }
    
    .stars {
      display: flex;
      gap: 0.5rem;
    }
    
    .star {
      font-size: 2rem;
      cursor: pointer;
      transition: all 0.2s;
      user-select: none;
      display: inline-block;
      padding: 4px;
      margin: 0 2px;
    }
    
    .star-empty {
      color: #d1d5db;
    }
    
    .star-filled {
      color: #fbbf24;
    }
    
    .star:hover:not(.disabled) {
      color: #fbbf24;
      transform: scale(1.2);
      text-shadow: 0 0 8px rgba(251, 191, 36, 0.5);
    }
    
    .star.disabled {
      cursor: not-allowed;
      opacity: 0.5;
    }
    
    .star-value {
      font-size: 0.875rem;
      color: #6b7280;
      font-weight: 500;
    }
  `],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => StarRatingComponent),
      multi: true
    }
  ]
})
export class StarRatingComponent implements ControlValueAccessor, OnInit, OnChanges {
  @Input() label: string = '';
  @Input() maxStars: number = 5;
  @Input() showValue: boolean = true;
  @Input() disabled: boolean = false;
  @Output() ratingChange = new EventEmitter<number>();

  value: number = 0;
  stars: number[] = [];

  private onChange = (value: number) => {};
  private onTouched = () => {};

  ngOnInit() {
    this.initializeStars();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['maxStars']) {
      this.initializeStars();
    }
  }

  private initializeStars() {
    this.stars = Array(this.maxStars).fill(0);
  }

  onStarClick(rating: number) {
    if (this.disabled) return;
    
    console.log('Star clicked:', rating);
    this.value = rating;
    this.onChange(this.value);
    this.ratingChange.emit(this.value);
  }

  // ControlValueAccessor implementation
  writeValue(value: number): void {
    this.value = value || 0;
  }

  registerOnChange(fn: (value: number) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
}
