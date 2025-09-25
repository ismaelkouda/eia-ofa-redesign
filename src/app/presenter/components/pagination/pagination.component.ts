import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [FormsModule, DropdownModule],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.scss',
})
export class PaginationComponent {
  @Input() itemsPerPage: number = 1;
  @Input() currentPage: number | undefined = 1;
  @Input() totalPages: any;
  @Input() data: any[] | null = [];
  @Output() currentPageChange: EventEmitter<number> = new EventEmitter<number>();

  constructor() { }

  // get calculatedTotalPages(): number {
  //   if (this.totalPages) {
  //     return this.totalPages;
  //   }
  //   return Math.ceil(this.data.length / this.itemsPerPage);
  // }

  goToPage(page: number | string) {
    if (typeof page === 'number') {
      if (page >= 1 && page <= this.totalPages) {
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
    if (this.currentPage && this.currentPage > 1) {
      this.currentPage--;
      this.currentPageChange.emit(this.currentPage);
    }
  }

  goToNextPage() {
    if (this.currentPage && (this.currentPage < this.totalPages)) {
      this.currentPage++;
      this.currentPageChange.emit(this.currentPage);
    }
  }
  
  getPagesToShow(): (number | string)[] {
    const pagesToShow: (number | string)[] = [];
    // const totalPages = this.calculatedTotalPages;

    if (this.totalPages <= 10) {
      for (let i = 1; i <= this.totalPages; i++) {
        pagesToShow.push(i);
      }
    } else {
      if (this.currentPage && (this.currentPage <= 5)) {
        for (let i = 1; i <= 7; i++) {
          pagesToShow.push(i);
        }
        pagesToShow.push('...');
        pagesToShow.push(this.totalPages);
      } else if (this.currentPage && (this.currentPage >= this.totalPages - 4)) {
        pagesToShow.push(1);
        pagesToShow.push('...');
        for (let i = this.totalPages - 6; i <= this.totalPages; i++) {
          pagesToShow.push(i);
        }
      } else {
        pagesToShow.push(1);
        pagesToShow.push('...');
        if (this.currentPage) {
          for (let i = this.currentPage - 2; i <= this.currentPage + 2; i++) {
            pagesToShow.push(i);
          }
        }
        pagesToShow.push('...');
        pagesToShow.push(this.totalPages);
      }
    }

    return pagesToShow;
  }
}
