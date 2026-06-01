import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { CommonlistsComponent } from '../../shared/components/commonlists/commonlists.component';
import { CommonModule } from '@angular/common';
import { PaginationComponent } from '../../shared/components/pagination/pagination.component';
import { StatuscolorleadDirective } from '../../shared/directive/leadstatus/statuscolorlead.directive';
import { LeadstatusPipe } from '../../shared/pipe/leadstaus/leadstatus.pipe';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DrawerComponent } from '../../shared/components/drawer/drawer.component';
import { SkeletonModule } from 'primeng/skeleton';
import { BlurafterDirective } from '../../shared/directive/blur/blurafter.directive';
import { SkeletonComponent } from '../../shared/components/loader/skeleton/skeleton.component';
import { environment } from '../../../environments/environment';
import {
  distinctUntilChanged,
  filter,
  map,
  Observable,
  Subject,
  take,
  takeUntil,
} from 'rxjs';
import { GlobalsearchService } from '../../shared/services/globalsearch/globalsearch.service';
import { MessageService } from 'primeng/api';
import { HttpService } from '../../core/services/http/http.service';
import { JsonService } from '../../core/services/json/json.service';
import { StateService } from '../../core/services/state/state.service';
import { OpendialogService } from '../../shared/services/dialog/opendialog.service';
import { ExportService } from '../../shared/services/exports/export.service';
import { ActionsComponent } from './components/actions/actions.component';
import { selectCustomFields } from '../../core/store/custom-fields/custom-fields.selectors';
import { Store } from '@ngrx/store';
import { loadCustomFields } from '../../core/store/custom-fields/custom-fields.actions';
import {
  CustomField,
  LeadService,
} from '../../core/services/lead/lead.service';

@Component({
  selector: 'app-lead',
  standalone: true,
  imports: [
    RouterLink,
    ButtonComponent,
    CommonlistsComponent,
    CommonModule,
    PaginationComponent,
    StatuscolorleadDirective,
    LeadstatusPipe,
    ReactiveFormsModule,
    FormsModule,
    ActionsComponent,
    DrawerComponent,
    BlurafterDirective,
    SkeletonModule,
    SkeletonComponent,
  ],
  templateUrl: './lead.component.html',
  styleUrl: './lead.component.css',
})
export class LeadComponent {
  private apiUrl: string = environment.apiUrl;
  leadList: any[] = [];
  headers: string[] = [];
  first: number = 0;
  rows: number = 10;
  totalRecords: number = 0;
  rowsPerPage = 10;
  currentPage = 1;
  leadStatus: any[] = [];
  totalLead: number = 0;
  currentDate: any;
  currentfileName: string = '';
  idLead: number = 0;
  leadLimit: number = 0;
  loading: boolean = false;
  private isImportable: boolean = false;
  private destroy$ = new Subject<void>();
  customColumns: { key: string; label: string }[] = [];
  customFields: CustomField[] = [];
  customFields$ = this.store.select(selectCustomFields);

  constructor(
    private _router: Router,
    private _globalSearchService: GlobalsearchService,
    private _messageService: MessageService,
    private _httpService: HttpService,
    private _jsonService: JsonService,
    private _stateService: StateService,
    private _opendialog: OpendialogService,
    private _exportService: ExportService,
    private store: Store,
    private _leadService: LeadService,
  ) {}

  ngOnInit() {
    this.loading = true;
    const Limits = JSON.parse(localStorage.getItem('features') || '{}');
    this.leadLimit = Limits.limits.leads.perDayLimit;
    this.isImportable = Limits.featureFlags.leadManagement.allowBulkImport;
    this.leadStatus = Limits.leadStatuses;

    this.store
      .select(selectCustomFields)
      .pipe(take(1))
      .subscribe((fields: CustomField[]) => {
        if (!fields || fields.length === 0) {
          this.store.dispatch(loadCustomFields());
        }
      });

    this.store
      .select(selectCustomFields)
      .pipe(takeUntil(this.destroy$))
      .subscribe((fields: CustomField[]) => {
        if (fields.length > 0) {
          this.customFields = fields;
          this.customColumns = fields.map((cf: CustomField) => ({
            key: this._leadService.normalizeFieldKey(cf.name),
            label: cf.label || cf.name || 'Field',
          }));

          if (this.leadList.length > 0) {
            this.leadList = this.leadList.map((lead) =>
              this._leadService.hydrateLeadCustomFields(
                lead,
                this.customFields,
              ),
            );
          }
        }
      });

    this.getleadList();

    this._stateService.idLead$
      .pipe(takeUntil(this.destroy$))
      .subscribe((id: number) => {
        if (id > 0) {
          this.idLead = id;
          this.LeadNotes(id);
        }
      });

    this._stateService.isLeadDeleted$
      .pipe(takeUntil(this.destroy$))
      .subscribe((leadId: number) => {
        if (leadId > 0) {
          this.getleadList();
        }
      });

    this._globalSearchService.search$
      .pipe(
        filter((s) => s.scope === 'leads'),
        map((s) => s.value),
        distinctUntilChanged(),
        takeUntil(this.destroy$),
      )
      .subscribe((searchTerm) => {
        if (searchTerm) {
          this.searchLead(searchTerm);
        } else {
          this.getleadList();
        }
      });
  }

  handleAction(action: string, event: Event) {
    switch (action) {
      case 'back':
        this.redirectToLead();
        break;

      default:
        console.warn('Unknown action');
    }
  }

  getTodayLead(data: any) {
    const today = new Date().toLocaleDateString('en-CA');
    const filteredData = data.filter((item: any) => {
      const itemDate = new Date(item.createdAt).toLocaleDateString('en-CA');
      return itemDate === today;
    });

    return filteredData;
  }

  get isTodayLimitExceeded(): boolean {
    if (!this.leadLimit) return false;

    const today = new Date().toLocaleDateString('en-CA');

    const todayLeads = this.leadList.filter(
      (l) => new Date(l.createdAt).toLocaleDateString('en-CA') === today,
    );

    return todayLeads.length > this.leadLimit;
  }

  redirectToLead() {
    this._router.navigate(['/leads/add']);
  }

  getleadList() {
    this._httpService.get(`${this.apiUrl}admin/leads`).subscribe((res) => {
      if (res.data) {
        this._stateService.setFeature(1);
        this.processLeadResponse(res.data);

        this.currentDate = this.getTodayLead(res.data);
        this._stateService.setTotalLead(this.currentDate.length);
        this.loading = false;
      }
    });
  }

  searchLead(term: string) {
    this._httpService
      .get(`${this.apiUrl}admin/leads?search=${term}`)
      .subscribe((res) => {
        this.processLeadResponse(res.data);
      });
  }

  private processLeadResponse(leads: any[]) {
    if (!leads || !leads.length) {
      this.leadList = [];
      return;
    }

    leads.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

    const today = new Date().toLocaleDateString('en-CA');
    const todayLeads = leads.filter(
      (l) => new Date(l.createdAt).toLocaleDateString('en-CA') === today,
    );

    const extraCount = todayLeads.length - this.leadLimit;
    this.leadList = leads.map((lead, index) => {
      const leadDate = new Date(lead.createdAt).toLocaleDateString('en-CA');
      let shouldBlur = false;
      if (leadDate === today && extraCount > 0) {
        shouldBlur = index < extraCount;
      }
      return {
        ...lead,
        shouldBlur,
        ...this._leadService.hydrateLeadCustomFields(lead, this.customFields),
      };
    });
    this.totalRecords = this.leadList.length;
  }

  prepareExportData() {
    const rows = this.leadList.map((lead) => {
      const row: any = {};
      this.customColumns.forEach((col) => {
        row[col.label] = lead.fieldMap[col.key] || '-';
      });
      row['Status'] =
        this.leadStatus.find((s) => s.id === lead.statusId)?.name || '-';
      row['Created'] = new Date(lead.createdAt).toLocaleString();
      return row;
    });

    return rows;
  }

  onStatusChange(value: any, leads: any, leadId: number) {
    const payload = {
      status: value,
    };
    this.editLead(payload, leadId);
  }

  shouldBlur(lead: any): number {
    return lead.shouldBlur ? 999 : -1;
  }

  editLead(data: any, leadId: number) {
    this._httpService
      .put(`${this.apiUrl}admin/leads/`, leadId, data)
      .subscribe((res: any) => {
        if (res) {
          this.showSuccessToaster(res.message);
        } else {
          this.showErrorToaster(res.message);
        }
      });
  }

  LeadNotes(idLeads: number) {
    this._httpService
      .get(`${this.apiUrl}admin/leads/${idLeads}/notes`)
      .subscribe((res: any) => {
        if (res.data) {
          const leadNotes = res.data.reverse();
          this._stateService.leadListing$.next(leadNotes);
        } else {
          this._stateService.leadListing$.next([]);
        }
      });
  }

  removeLead(leadId: number) {
    this.leadList = this.leadList.filter((lead) => lead.id !== leadId);
    this.totalRecords = this.leadList.length;

    if ((this.currentPage - 1) * this.rowsPerPage >= this.totalRecords) {
      this.currentPage = Math.max(this.currentPage - 1, 1);
    }
    this._stateService.setTotalLead(this.totalRecords);
  }

  onPageChange(event: any) {
    this.currentPage = event.page;
    this.rowsPerPage = event.rows;
  }

  get paginatedLeads() {
    const startIndex = (this.currentPage - 1) * this.rowsPerPage;
    const endIndex = startIndex + this.rowsPerPage;
    if (!this.leadList || this.leadList.length === 0) {
      return [];
    }
    return this.leadList.slice(startIndex, endIndex);
  }

  onImport() {
    if (this.isImportable) {
      alert('Importing wait a minites ... ');
    } else {
      this.openDialog();
    }
  }

  onViewClick() {
    this.openDialog();
  }

  RecordsExport(records: any, type: string) {
    this.currentfileName = new Date().toISOString().split('T')[0];
    const exportData = this.prepareExportData();
    if (type === 'pdf') {
      this._exportService.exportPDF(exportData, this.currentfileName);
    }
    if (type === 'excel') {
      this._exportService.exportExcel(exportData, this.currentfileName);
    }
    if (type === 'csv') {
      this._exportService.exportCSV(exportData, this.currentfileName);
    }
  }

  onExport() {
    const ref = this.openExportDialog();
    ref.onClose.subscribe((result: any) => {
      if (!result) return;
      this.RecordsExport(this.leadList, result.data.fileType);
    });
  }

  openExportDialog() {
    return this._opendialog.openExportDialog();
  }

  openDialog() {
           const messages = {
             title: 'Unlock More Power for Your Business',
             description:
               'Upgrade your plan to unlock powerful tools that help you manage more leads, automate workflows, and grow your business faster.',
           };
           this._opendialog.openUpgradeDialog(messages);
  }

  getLeadNote() {
    this._httpService
      .get(`${this.apiUrl}admin/leads/{{leadId}}/notes`)
      .subscribe((res: any) => {
        if (res) {
        }
      });
  }

  sendMail(event: any) {
    // console.log("event ::",event);
  }

  showSuccessToaster(message: string) {
    this._messageService.add({
      severity: 'success',
      summary: 'Success',
      detail: message,
    });
  }

  showErrorToaster(message: string) {
    this._messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: message,
    });
  }
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
