import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { LoaderComponent } from '../../../../shared/components/loader/loader/loader.component';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination.component';
import { SkeletonComponent } from '../../../../shared/components/loader/skeleton/skeleton.component';


@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [SkeletonComponent,PaginationComponent,LoaderComponent,CommonModule],
  templateUrl: './payment.component.html',
  styleUrl: './payment.component.css'
})
export class PaymentComponent {
    loading:boolean=true;
    first: number = 0;
    rows: number = 10;
    totalRecords: number = 0;
    rowsPerPage = 10;
    currentPage = 1;

    onPageChange(event: any) {
    this.currentPage = event.page;
    this.rowsPerPage = event.rows;
  }

}
