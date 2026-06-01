import { Component, EventEmitter, Input, Output } from '@angular/core';
import { PaginatorModule } from 'primeng/paginator';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pagination',
 standalone: true, 
  imports: [PaginatorModule, CommonModule],
  templateUrl: './pagination.component.html',
})
export class PaginationComponent {
  @Input() totalRecords = 0;
  @Input() rowsPerPage = 10;
  @Input() currentPage = 1;

  @Output() pageChange = new EventEmitter<{
    page: number;
    rows: number;
  }>();

  onPageChange(event: any) {
    this.pageChange.emit({
      page: event.page + 1, // PrimeNG is 0-based
      rows: event.rows,
    });
  }

  get startRecord(): number {
    return this.totalRecords === 0
      ? 0
      : (this.currentPage - 1) * this.rowsPerPage + 1;
  }

  get endRecord(): number {
    const end = this.currentPage * this.rowsPerPage;
    return end > this.totalRecords ? this.totalRecords : end;
  }
}
