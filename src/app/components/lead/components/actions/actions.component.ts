import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Subject, takeUntil } from 'rxjs';
import { HttpService } from '../../../../core/services/http/http.service';
import { environment } from '../../../../../environments/environment';
import { ConfirmService } from '../../../../shared/services/alert/confirmation.service';
import { DrawerComponent } from '../../../../shared/components/drawer/drawer.component';
import { StateService } from '../../../../core/services/state/state.service';
import { OpendialogService } from '../../../../shared/services/dialog/opendialog.service';

@Component({
  selector: 'app-actions',
  standalone: true,
  imports: [DrawerComponent],
  templateUrl: './actions.component.html',
  styleUrl: './actions.component.css',
})
export class ActionsComponent {
  showSidebar = false;
  @Input() leadData: any;
  @Input() leadLength: number = 0;
  totalLeads: number = 0;
  @Output() onsendMail = new EventEmitter<any>();
  private destroy$ = new Subject<void>();

  notesLeads: any = [];
  idLead: number = 0;

  private readonly apiUrl: string = environment.apiUrl;

  constructor(
    private _router: Router,
    private _alertService: ConfirmService,
    private _messageService: MessageService,
    private _httpService: HttpService,
    private _stateService: StateService,
    private _dialogService: OpendialogService,
  ) {}

  ngOnInit() {
    this._stateService.leadListing$.subscribe((notes) => {
      this.notesLeads = notes;
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['leadData'] && this.leadData?.length) {
      this.totalLeads = this.leadLength;
      console.log('leadData ::::', this.leadData);
    }
  }

  onEdit(lead: any, idLead: number) {
    this._router.navigate(['leads/edit'], {
      state: { leads: lead, leadId: idLead, totalLead: this.totalLeads },
    });
  }

  onSmartDetail(idLead: number) {
    this._router.navigate(['/leads', idLead]);
  }

  onDelete(event: Event, id: number, title: string) {
    this._alertService.delete(
      event,
      {
        data: id,
        header: 'Delete Lead',
        message: `Are you sure you want to delete this lead ... ?`,
        acceptLabel: 'Delete',
      },
      (leadId) => {
        this.deleteLead(leadId!);
      },
    );
  }

  deleteLead(leadtId: number) {
    this._httpService.delete(`${this.apiUrl}admin/leads/`, leadtId).subscribe({
      next: (res: any) => {
        this.showSuccessToaster(res.message);
        this._stateService.isLeadDeleted$.next(leadtId);
      },
      error: (err: any) => {
        this.showErrorToaster(err);
      },
    });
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

  openSidebar(idLead: number, leadInfo: any) {
    if (idLead > 0) {
      this.idLead = idLead;
      this._stateService.idLead$.next(idLead);
      this._stateService.leadInfo$.next(leadInfo);

      this.showSidebar = true;
    }
  }

  onSendEmail(data: any) {
    if (data && data.length > 0) {
      const ref = this._dialogService.opensendMail();
      ref.onClose.subscribe((result: any) => {
        if (!result) return;

        this.onsendMail.emit(result);
      });
    }
  }

  saveLeadNote(notes: string) {
    const payload = { note: notes };
    if (this.idLead > 0 && this.idLead != 0 && payload.note != '') {
      this._httpService
        .post(`${this.apiUrl}admin/leads/${this.idLead}/notes`, payload)
        .subscribe((res: any) => {
          if (res.data) {
          }
        });
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
