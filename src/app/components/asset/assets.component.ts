import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { CommonlistsComponent } from '../../shared/components/commonlists/commonlists.component';
import { CommonModule } from '@angular/common';
import { SkeletonModule } from 'primeng/skeleton';
import { EllipsisPipe } from '../../shared/pipe/ellipsis/ellipsis.pipe';
import { PaginationComponent } from '../../shared/components/pagination/pagination.component';
import { LoaderComponent } from '../../shared/components/loader/loader/loader.component';
import { SkeletonComponent } from '../../shared/components/loader/skeleton/skeleton.component';
import { ToggleComponent } from '../../shared/components/typebutton/toggle/toggle.component';
import { environment } from '../../../environments/environment';
import { HttpService } from '../../core/services/http/http.service';
import { ConfirmationService, MessageService } from 'primeng/api';
import { StateService } from '../../core/services/state/state.service';
import { GlobalsearchService } from '../../shared/services/globalsearch/globalsearch.service';
import { ConfirmService } from '../../shared/services/alert/confirmation.service';
import { distinctUntilChanged, filter, map, Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-assets',
  standalone: true,
  imports: [
    RouterLink,
    ButtonComponent,
    CommonlistsComponent,
    CommonModule,
    RouterLink,
    SkeletonModule,
    EllipsisPipe,
    PaginationComponent,
    LoaderComponent,
    SkeletonComponent,
    ToggleComponent
  ],
  templateUrl: './assets.component.html',
  styleUrl: './assets.component.css'
})
export class AssetsComponent {
   private apiUrl: string = environment.apiUrl;
    productListing: any[] = [];
    first: number = 0;
    rows: number = 10;
    totalRecords: number = 0;
    rowsPerPage = 10;
    currentPage = 1;
    assetsLimit: number = 0;
    readonly imageBaseUrl: string = environment.ImageBaseUrl;
    loading: boolean = false;
    onsearch: boolean = false;
    isActive: boolean = false;
    private destroy$ = new Subject<void>();
  
    constructor(
      private _router: Router,
      private _httpService: HttpService,
      private messageService: MessageService,
      private _confirmationService: ConfirmationService,
      private _loaderService: StateService,
      private _globalSearchService: GlobalsearchService,
      private _alertService: ConfirmService,
      private _stateService: StateService,
    ) {}
  
    ngOnInit() {
      this.loading = true;
      const assetsLimits = JSON.parse(localStorage.getItem('features') || '{}');
      this.assetsLimit = assetsLimits.limits.products.max;
      this.productList();
  
      this._globalSearchService.search$
        .pipe(
          filter((s) => s.scope === 'assets'),
          map((s) => s.value),
          distinctUntilChanged(),
          takeUntil(this.destroy$),
        )
        .subscribe((searchTerm) => {
          this.onsearch = true;
          if (searchTerm) {
            this.searchProduct(searchTerm);
          } else {
            this.productList();
          }
        });
    }
    handleAction(action: string, event: Event) {
      console.log('event ', event);
      switch (action) {
        case 'addProduct':
          this.redirectToLead();
          break;
  
        default:
          console.warn('Unknown action');
      }
    }
  
    redirectToLead() {
      this._router.navigate(['/assets/add']);
    }
  
    productList() {
      this._httpService.get(`${this.apiUrl}admin/products`).subscribe((res) => {
        if (res) {
          this.loading = false;
          this.productListing = res.data;
          this._stateService.setFeature(2);
          this.totalRecords = res.data.length;
          this._stateService.setTotalProduct(this.totalRecords);
        }
      });
    }
  
    searchProduct(term: string) {
      const searchTerm = term.toLowerCase();
      this.productListing = this.productListing.filter((element: any) => {
        return (
          element.name?.toLowerCase().includes(searchTerm) ||
          element.email?.toLowerCase().includes(searchTerm)
        );
      });
      this.onsearch = false;
    }
  
    onDelete(event: Event, id: number, title: string) {
      this._alertService.delete(
        event,
        {
          data: id,
          header: 'Delete Product',
          message: `Are you sure you want to delete this <b>${title}</b> Product?`,
          acceptLabel: 'Delete',
        },
        () => {
          this.deleteProduct(id);
        },
      );
    }
  
    deleteProduct(prodctId: number) {
      this._httpService
        .delete(`${this.apiUrl}admin/products/`, prodctId)
        .subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Deleted',
              detail: 'Product deleted successfully',
            });
            this.hideLoader();
            this.productList();
          },
          error: (err) => {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: err.error.message || 'Delete failed',
            });
            this.hideLoader();
          },
        });
    }
  
    get paginatedProduct() {
      const startIndex = (this.currentPage - 1) * this.rowsPerPage;
      const endIndex = startIndex + this.rowsPerPage;
      this.hideLoader();
      if (!this.productListing || this.productListing.length === 0) {
        return [];
      }
      return this.productListing.slice(startIndex, endIndex);
    }
  
    onProductEdit(data: any, id: number) {
      this._router.navigate(['assets/edit'], {
        state: { products: data, productId: id },
      });
    }
  
    toggleStatus() {
      this.isActive = !this.isActive;
    }
  
    onChangeStatus(event:any){
          this._httpService
            .patch(`${this.apiUrl}admin/products/${event.id}/status`, 0, {
              isActive: event.status,
            })
            .subscribe((res: any) => {
              if (res) {
                console.log('success fully ', res);
              }
            });
    }
  
    onPageChange(event: any) {
      this.currentPage = event.page;
      this.rowsPerPage = event.rows;
    }
  
    hideLoader() {
      this._loaderService.hideLoader();
    }
    showLoader() {
      this._loaderService.showLoader();
    }
  
    ngOnDestroy(): void {
      this.destroy$.next();
      this.destroy$.complete();
    }

}
