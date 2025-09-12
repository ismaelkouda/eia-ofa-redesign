import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [FormsModule, DropdownModule],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.scss'
})
export class PaginationComponent {
  @Input() itemsPerPage: number = 1;
  @Input() currentPage = 1;
  @Input() totalPages: any;
  @Input() data: any[] = [];
  @Output() currentPageChange: EventEmitter<number> = new EventEmitter<number>();
  
  constructor() { }

  get calculatedTotalPages(): number {
    if (this.totalPages) {
      return this.totalPages;
    }
    return Math.ceil(this.data.length / this.itemsPerPage);
  }

  goToPage(page: number | string) {
    if (typeof page === 'number') {
      if (page >= 1 && page <= this.calculatedTotalPages) {
        this.currentPage = page;
        this.currentPageChange.emit(this.currentPage);
      }
    }
  }

  type(page: number | string): boolean {
    if (typeof page === 'number') {
      return true;
    } else {
      return false;
    }
  }

  goToPreviousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.currentPageChange.emit(this.currentPage);
    }
  }

  goToNextPage() {
    if (this.currentPage < this.calculatedTotalPages) {
      this.currentPage++;
      this.currentPageChange.emit(this.currentPage);
    }
  }
  
  getPagesToShow(): (number | string)[] {
    const pagesToShow: (number | string)[] = [];
    const totalPages = this.calculatedTotalPages;

    if (totalPages <= 10) {
      for (let i = 1; i <= totalPages; i++) {
        pagesToShow.push(i);
      }
    } else {
      if (this.currentPage <= 5) {
        for (let i = 1; i <= 7; i++) {
          pagesToShow.push(i);
        }
        pagesToShow.push('...');
        pagesToShow.push(totalPages);
      } else if (this.currentPage >= totalPages - 4) {
        pagesToShow.push(1);
        pagesToShow.push('...');
        for (let i = totalPages - 6; i <= totalPages; i++) {
          pagesToShow.push(i);
        }
      } else {
        pagesToShow.push(1);
        pagesToShow.push('...');
        for (let i = this.currentPage - 2; i <= this.currentPage + 2; i++) {
          pagesToShow.push(i);
        }
        pagesToShow.push('...');
        pagesToShow.push(totalPages);
      }
    }

    return pagesToShow;
  }
}
