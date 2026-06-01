import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ConfirmationService, MessageService } from 'primeng/api';
import { CommonModule } from '@angular/common';
import { SkeletonModule } from 'primeng/skeleton';
import { Router } from '@angular/router';
import { distinctUntilChanged, filter, map, Subject, takeUntil } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ToggleComponent } from '../../../shared/components/typebutton/toggle/toggle.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { LoaderComponent } from '../../../shared/components/loader/loader/loader.component';
import { HttpService } from '../../../core/services/http/http.service';
import { StateService } from '../../../core/services/state/state.service';
import { ConfirmService } from '../../../shared/services/alert/confirmation.service';
import { GlobalsearchService } from '../../../shared/services/globalsearch/globalsearch.service';


@Component({
  selector: 'app-listindustry',
  standalone: true,
  imports: [
    CommonModule,
    SkeletonModule,
    PaginationComponent,
    ToggleComponent,
    LoaderComponent,
  ],
  templateUrl: './listindustry.component.html',
  styleUrl: './listindustry.component.css',
})
export class ListindustryComponent {
  readonly apiUrl: string = environment.apiUrl;
  industryForm!: FormGroup;
  industriesList: any[] = [];
  loading: boolean = true;
  first: number = 0;
  rows: number = 10;
  totalRecords: number = 0;
  rowsPerPage = 10;
  currentPage = 1;
  onsearch: boolean = false;
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private _httpService: HttpService,
    private _messageService: MessageService,
    private _loaderService: StateService,
    private _router: Router,
    private _confirmationService: ConfirmationService,
    private _alertService: ConfirmService,
    private _globalSearchService: GlobalsearchService,
  ) {
    this.industryForm = this.fb.group({
      name: ['', Validators.required],
      defaultFields: this.fb.array([]),
    });
  }

  ngOnInit() {
    this.getIndustry();

    this._globalSearchService.search$
      .pipe(
        filter((s) => s.scope === 'industry'),
        map((s) => s.value),
        distinctUntilChanged(),
        takeUntil(this.destroy$),
      )
      .subscribe((searchTerm) => {
        this.onsearch = true;
        if (searchTerm) {
          // this.onsearch = true;
          this.searchUser(searchTerm);
        } else {
          this.onsearch = false;
          this.getIndustry();
        }
      });
  }

  getIndustry() {
    this._httpService
      .get(`${this.apiUrl}admin/industries`)
      .subscribe((res: any) => {
        this.loading = false;
        this.industriesList = res.data;
        this.totalRecords = res.data.length;
      });
  }

  searchUser(term: string) {
    const searchTerm = term.toLowerCase();
    this.industriesList = this.industriesList.filter((element: any) => {
      return element.name?.toLowerCase().includes(searchTerm);
      // element.email?.toLowerCase().includes(searchTerm)
    });
    this.onsearch = false;
  }

  onPageChange(event: any) {
    this.currentPage = event.page;
    this.rowsPerPage = event.rows;
  }

  get paginatedIndustries() {
    const startIndex = (this.currentPage - 1) * this.rowsPerPage;
    const endIndex = startIndex + this.rowsPerPage;
    this.hideLoader();
    return this.industriesList.slice(startIndex, endIndex);
  }

  onUpdate(data: any, id: number) {
    this._router.navigate(['setting/edit-industry'], {
      state: { induId: id, induData: data },
    });
  }
  onDelete(event: Event, id: number, title: string) {
    this._alertService.delete(
      event,
      {
        data: id,
        header: 'Delete Industry',
        message: `Are you sure you want to delete this <b>${title}</b> Industry?`,
        acceptLabel: 'Delete',
      },
      () => {
        this.deleteIndustry(id);
      },
    );
  }

  onChangeStatus(event: any) {
    this._httpService
      .patch(`${this.apiUrl}admin/industries/${event.id}/status`, 0, {
        isActive: event.status,
      })
      .subscribe((res: any) => {
        if (res) {
          console.log(res);
        }
      });
  }

  deleteIndustry(id: number) {
    this._httpService
      .delete(`${this.apiUrl}admin/industries/`, id)
      .subscribe((res) => {
        if (res) {
          this.showSuccessToaster(res.message);
          this.getIndustry();
        }
      });
  }

  createPage(event: any, industryId: number) {
    this._router.navigate(['setting/industries/page'], {
      state: { industryId: industryId },
    });
  }

  showLoader() {
    this._loaderService.showLoader();
  }
  hideLoader() {
    this._loaderService.hideLoader();
  }
  showSuccessToaster(message: string) {
    this._messageService.add({
      severity: 'success',
      summary: 'Success',
      detail: message,
    });
  }

  hideErrorToaster(message: string) {
    this._messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: message,
    });
  }
}
