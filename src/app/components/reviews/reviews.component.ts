import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { EllipsisPipe } from '../../shared/pipe/ellipsis/ellipsis.pipe';
import { StarhtmlPipe } from '../../shared/pipe/star/starhtml.pipe';
import { BlurafterDirective } from '../../shared/directive/blur/blurafter.directive';
import { PaginationComponent } from '../../shared/components/pagination/pagination.component';
import { LoaderComponent } from '../../shared/components/loader/loader/loader.component';
import { SkeletonComponent } from '../../shared/components/loader/skeleton/skeleton.component';
import { environment } from '../../../environments/environment';
import { distinctUntilChanged, filter, map, Subject, takeUntil } from 'rxjs';
import { HttpService } from '../../core/services/http/http.service';
import { OpendialogService } from '../../shared/services/dialog/opendialog.service';
import { StateService } from '../../core/services/state/state.service';
import { GlobalsearchService } from '../../shared/services/globalsearch/globalsearch.service';

@Component({
  selector: 'app-reviews',
  standalone: true,
  imports: [
    CommonModule,
    EllipsisPipe,
    StarhtmlPipe,
    BlurafterDirective,
    PaginationComponent,
    LoaderComponent,
    SkeletonComponent,
  ],
  templateUrl: './reviews.component.html',
  styleUrl: './reviews.component.css'
})
export class ReviewsComponent  implements OnInit{

  reviewList: any = [];
    private readonly apiUrl: string = environment.apiUrl;
    private readonly imageUrl = environment.ImageBaseUrl;
    defaultImage: string = '';
    features: any = [];
    reviewslength: number = 0;
    visibleLimit = 10;
    first: number = 0;
    rows: number = 10;
    totalRecords: number = 0;
    rowsPerPage = 10;
    currentPage = 1;
    viewReviesLimit: number = 0;
    onsearch: boolean = false;
    loading: boolean = false;
    private destroy$ = new Subject<void>();
    constructor(
      private _httpService: HttpService,
      private _opendialog: OpendialogService,
      private _stateService: StateService,
      private _globalSearchService: GlobalsearchService,
    ) {}
  
    get blurAll(): boolean {
      return this.reviewList?.length > 10;
    }
  
    ngOnInit(): void {
      this.features = JSON.parse(localStorage.getItem('features') || '[]');
      this.viewReviesLimit = this.features.limits.social.reviewMaskLimit;
      this._stateService.setFeature(1);
      this.loading = true;
      this.reviews();
  
      this._globalSearchService.search$
        .pipe(
          filter((s) => s.scope === 'reviews'),
          map((s) => s.value),
          distinctUntilChanged(),
          takeUntil(this.destroy$),
        )
        .subscribe((searchTerm) => {
          this.onsearch = true;
          if (searchTerm) {
            this.searchreviews(searchTerm);
          } else {
            this.reviews();
          }
        });
    }
    reviews() {
      this._httpService
        .get(`${this.apiUrl}admin/users/reviews`)
        .subscribe((res: any) => {
          if (res) {
            this.reviewList = res.data;
            this.reviewslength = res.data.length;
            this.totalRecords = res.data.length;
            this.loading = false;
          }
        });
    }
  
    // getImage(path?: string): string {
    //   return path ? `${this.imageUrl}${path}` : this.defaultImage;
    // }
  
    searchreviews(term: any) {
      const searchTerm = term.toLowerCase();
      this.reviewList = this.reviewList.filter((element: any) => {
        return (
          element.visitorName?.toLowerCase().includes(searchTerm) ||
          element.visitorEmail?.toLowerCase().includes(searchTerm)
        );
      });
      this.onsearch = false;
    }
  
    onViewClick(): void {
      this.openDialog();
    }
  
    get showViewButton(): boolean {
      return this.reviewList.length > this.visibleLimit;
    }
  
    openDialog() {
      this._opendialog.openUpgradeDialog();
    }
  
    onPageChange(event: any) {
      this.currentPage = event.page;
      this.rowsPerPage = event.rows;
    }
  
    get paginatedLead() {
      const startIndex = (this.currentPage - 1) * this.rowsPerPage;
      const endIndex = startIndex + this.rowsPerPage;
      if (!this.reviewList || this.reviewList.length === 0) {
        return [];
      }
      return this.reviewList.slice(startIndex, endIndex);
    }
  
    get shouldShowViewButton(): boolean {
      return this.reviewList.length > this.viewReviesLimit;
    }

}
