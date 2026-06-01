import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import * as XLSX from 'xlsx';
import { environment } from '../../../environments/environment';
import { HttpService } from '../../core/services/http/http.service';
import {
  CustomField,
  LeadService,
} from '../../core/services/lead/lead.service';
import { Store } from '@ngrx/store';
import { selectCustomFields } from '../../core/store/custom-fields/custom-fields.selectors';
import { loadCustomFields } from '../../core/store/custom-fields/custom-fields.actions';
import { take } from 'rxjs';

type DialerStatus =
  | 'uploaded'
  | 'assigned'
  | 'confirmed'
  | 'interested'
  | 'not_interested'
  | 'declined'
  | 'rejected'
  | 'converted';

type DialerView = 'pipeline' | 'reports';
type DialerOutcome = 'interested' | 'not_interested' | 'declined' | 'rejected';

interface DialerRow {
  id: string;
  batchName: string;
  raw: Record<string, any>;
  customerName: string;
  phone: string;
  email: string;
  city: string;
  notes: string;
  assignedAgentId?: number | string;
  assignedAgentName?: string;
  status: DialerStatus;
  interest: 'pending' | DialerOutcome;
  createdAt: string;
  convertedLeadId?: number | string;
}

interface DialerReportStep {
  label: string;
  value: number;
  percent: number;
  className: string;
}

interface AgentReport {
  id: string;
  name: string;
  total: number;
  uploaded: number;
  assigned: number;
  confirmed: number;
  interested: number;
  notInterested: number;
  declined: number;
  rejected: number;
  converted: number;
  interestRate: number;
  conversionRate: number;
}

@Component({
  selector: 'app-dialer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dialer.component.html',
  styleUrl: './dialer.component.css',
})
export class DialerComponent {
  private readonly apiUrl: string = environment.apiUrl;
  private readonly storageKey = 'solidcorn_dialer_rows';
  private readonly aliasGroups: Record<string, string[]> = {
    name: [
      'name',
      'full name',
      'customer name',
      'client name',
      'lead name',
      'person name',
      'contact person',
      'contact name',
      'customer',
      'client',
    ],
    phone: [
      'phone',
      'phone no',
      'phone number',
      'mobile',
      'mobile no',
      'mobile number',
      'contact',
      'contact no',
      'contact number',
      'whatsapp',
      'whatsapp no',
      'whatsapp number',
      'cell',
      'cell phone',
      'telephone',
    ],
    email: [
      'email',
      'email id',
      'email address',
      'e mail',
      'e-mail',
      'mail',
      'mail id',
    ],
    city: [
      'city',
      'location',
      'area',
      'town',
      'district',
      'place',
      'address city',
    ],
    notes: [
      'notes',
      'note',
      'message',
      'requirement',
      'requirements',
      'remark',
      'remarks',
      'comment',
      'comments',
      'description',
      'query',
      'enquiry',
    ],
  };

  rows: DialerRow[] = [];
  agentList: any[] = [];
  customFields: CustomField[] = [];
  leadStatus: any[] = [];
  selectedAgentId = '';
  selectedFileName = '';
  searchTerm = '';
  statusFilter = 'all';
  pageSize = 25;
  currentPage = 1;
  readonly pageSizeOptions = [25, 50, 100, 250, 500, 0];
  activeView: DialerView = 'pipeline';
  isDragging = false;
  isOwner = false;
  currentUserId = '';
  currentRole = '';
  importing = false;
  convertingId = '';
  expandedRowId = '';

  constructor(
    private _httpService: HttpService,
    private _router: Router,
    private _messageService: MessageService,
    private _leadService: LeadService,
    private store: Store,
  ) {}

  ngOnInit() {
    this.currentRole = localStorage.getItem('role') || '';
    this.currentUserId = localStorage.getItem('userId') || '';
    this.isOwner = ['OWNER', 'SUPERADMIN'].includes(this.currentRole);

    if (!this.isOwner && this.currentRole !== 'AGENTS') {
      this._router.navigate(['/dashboard']);
      return;
    }

    const features = JSON.parse(localStorage.getItem('features') || '{}');
    this.leadStatus = features?.leadStatuses || JSON.parse(localStorage.getItem('leadStatuses') || '[]');

    this.loadRows();
    this.getUserList();
    this.loadCustomFields();
  }

  get filteredRows(): DialerRow[] {
    const term = this.searchTerm.trim().toLowerCase();

    return this.visibleRows.filter((row) => {
      const matchesStatus =
        this.statusFilter === 'all' || row.status === this.statusFilter;
      const matchesSearch =
        !term ||
        [row.customerName, row.phone, row.email, row.city, row.assignedAgentName]
          .some((value) => String(value || '').toLowerCase().includes(term));

      return matchesStatus && matchesSearch;
    });
  }

  get visibleRows(): DialerRow[] {
    if (this.isOwner) return this.rows;

    return this.rows.filter(
      (row) => String(row.assignedAgentId || '') === String(this.currentUserId),
    );
  }

  get paginatedRows(): DialerRow[] {
    if (!this.pageSize) return this.filteredRows;

    const start = (this.currentPage - 1) * this.pageSize;

    return this.filteredRows.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    if (!this.pageSize) return 1;

    return Math.max(1, Math.ceil(this.filteredRows.length / this.pageSize));
  }

  get visibleStart(): number {
    if (!this.filteredRows.length) return 0;
    if (!this.pageSize) return 1;

    return (this.currentPage - 1) * this.pageSize + 1;
  }

  get visibleEnd(): number {
    if (!this.pageSize) return this.filteredRows.length;

    return Math.min(this.currentPage * this.pageSize, this.filteredRows.length);
  }

  get stats() {
    const rows = this.visibleRows;

    return {
      total: rows.length,
      assigned: rows.filter((row) => row.status === 'assigned').length,
      confirmed: rows.filter((row) => row.status === 'confirmed').length,
      interested: rows.filter((row) => row.interest === 'interested').length,
      converted: rows.filter((row) => row.status === 'converted').length,
    };
  }

  get reportRows(): DialerRow[] {
    return this.isOwner ? this.rows : this.visibleRows;
  }

  get funnelReport(): DialerReportStep[] {
    const rows = this.reportRows;
    const total = rows.length;
    const assignedOrMore = rows.filter((row) => row.status !== 'uploaded').length;
    const confirmedOrMore = rows.filter((row) =>
      ['confirmed', 'interested', 'not_interested', 'declined', 'rejected', 'converted'].includes(row.status),
    ).length;
    const interested = rows.filter((row) => row.interest === 'interested').length;
    const converted = rows.filter((row) => row.status === 'converted').length;

    return [
      this.createReportStep('Uploaded', total, total, 'uploaded'),
      this.createReportStep('Assigned', assignedOrMore, total, 'assigned'),
      this.createReportStep('Confirmed', confirmedOrMore, total, 'confirmed'),
      this.createReportStep('Interested', interested, total, 'interested'),
      this.createReportStep('Converted', converted, total, 'converted'),
    ];
  }

  get outcomeReport(): DialerReportStep[] {
    const rows = this.reportRows;
    const total = rows.length;
    const pending = rows.filter((row) => row.interest === 'pending' && row.status !== 'converted').length;
    const interested = rows.filter((row) => row.interest === 'interested').length;
    const notInterested = rows.filter((row) => row.interest === 'not_interested').length;
    const declined = rows.filter((row) => row.interest === 'declined').length;
    const rejected = rows.filter((row) => row.interest === 'rejected').length;
    const converted = rows.filter((row) => row.status === 'converted').length;

    return [
      this.createReportStep('Pending', pending, total, 'pending'),
      this.createReportStep('Interested', interested, total, 'interested'),
      this.createReportStep('Not interested', notInterested, total, 'not-interested'),
      this.createReportStep('Declined', declined, total, 'declined'),
      this.createReportStep('Rejected', rejected, total, 'rejected'),
      this.createReportStep('Converted', converted, total, 'converted'),
    ];
  }

  get agentWiseReport(): AgentReport[] {
    const groups = new Map<string, AgentReport>();

    this.rows.forEach((row) => {
      const id = String(row.assignedAgentId || 'unassigned');
      const name = row.assignedAgentName || 'Unassigned';
      const report = groups.get(id) || {
        id,
        name,
        total: 0,
        uploaded: 0,
        assigned: 0,
        confirmed: 0,
        interested: 0,
        notInterested: 0,
        declined: 0,
        rejected: 0,
        converted: 0,
        interestRate: 0,
        conversionRate: 0,
      };

      report.total += 1;
      report.uploaded += row.status === 'uploaded' ? 1 : 0;
      report.assigned += row.status === 'assigned' ? 1 : 0;
      report.confirmed += row.status === 'confirmed' ? 1 : 0;
      report.interested += row.interest === 'interested' ? 1 : 0;
      report.notInterested += row.interest === 'not_interested' ? 1 : 0;
      report.declined += row.interest === 'declined' ? 1 : 0;
      report.rejected += row.interest === 'rejected' ? 1 : 0;
      report.converted += row.status === 'converted' ? 1 : 0;
      groups.set(id, report);
    });

    return Array.from(groups.values())
      .map((report) => ({
        ...report,
        interestRate: this.percent(report.interested, report.total),
        conversionRate: this.percent(report.converted, report.total),
      }))
      .sort((a, b) => b.converted - a.converted || b.interested - a.interested || b.total - a.total);
  }

  get topAgentReport(): AgentReport | null {
    return this.agentWiseReport.find((agent) => agent.id !== 'unassigned') || this.agentWiseReport[0] || null;
  }

  get canAssign(): boolean {
    return this.isOwner && !!this.selectedAgentId && this.selectedPendingRows.length > 0;
  }

  get selectedPendingRows(): DialerRow[] {
    return this.rows.filter((row) => row.status === 'uploaded');
  }

  reportWidth(value: number, total = this.reportRows.length): number {
    if (!value || !total) return 0;

    return Math.max(6, this.percent(value, total));
  }

  setPage(page: number) {
    this.currentPage = Math.min(Math.max(page, 1), this.totalPages);
  }

  resetPaging() {
    this.currentPage = 1;
  }

  trackRow(_: number, row: DialerRow): string {
    return row.id;
  }

  toggleRowDetails(row: DialerRow) {
    this.expandedRowId = this.expandedRowId === row.id ? '' : row.id;
  }

  rawFieldEntries(row: DialerRow): { key: string; value: string }[] {
    return Object.entries(row.raw || {})
      .filter(([key, value]) => !!key && String(value ?? '').trim() !== '')
      .map(([key, value]) => ({
        key,
        value: String(value),
      }))
      .slice(0, 24);
  }

  canWorkAsAgent(row: DialerRow): boolean {
    if (!row.assignedAgentId || row.status === 'uploaded') return false;

    return (
      !this.isOwner ||
      String(row.assignedAgentId) === String(this.currentUserId || 'owner') ||
      String(row.assignedAgentId) === 'owner'
    );
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDragging = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragging = false;

    const file = event.dataTransfer?.files?.[0];
    if (file) this.importFile(file);
  }

  onFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) this.importFile(file);
    input.value = '';
  }

  assignPendingRows() {
    const agent = this.agentList.find(
      (item) => String(item.id) === String(this.selectedAgentId),
    );

    if (!agent) {
      this.showError('Please select an agent.');
      return;
    }

    this.rows = this.rows.map((row) =>
      row.status === 'uploaded'
        ? {
            ...row,
            status: 'assigned',
            assignedAgentId: agent.id,
            assignedAgentName: agent.name || agent.email || `Agent #${agent.id}`,
          }
        : row,
    );
    this.saveRows();
    this.showSuccess('Lead sheet assigned to agent.');
  }

  handleRowAction(row: DialerRow, action: string) {
    if (!action) return;

    if (action === 'confirmed') {
      this.confirmRow(row);
      return;
    }

    if (['interested', 'not_interested', 'declined', 'rejected'].includes(action)) {
      this.markInterest(row, action as DialerOutcome);
    }
  }

  markInterest(row: DialerRow, interest: DialerOutcome) {
    row.interest = interest;
    row.status = interest;
    this.saveRows();
  }

  confirmRow(row: DialerRow) {
    row.status = 'confirmed';
    this.saveRows();
  }

  convertToLead(row: DialerRow) {
    if (row.status === 'converted') return;

    const customFields = this.mapRowToCustomFields(row);

    if (!customFields.length) {
      this.showError('No matching CRM custom fields found for this row.');
      return;
    }

    this.convertingId = row.id;
    this._httpService
      .post(`${this.apiUrl}admin/leads`, {
        status: this.defaultLeadStatusId(),
        customFields,
      })
      .subscribe({
        next: (res: any) => {
          row.status = 'converted';
          row.convertedLeadId = res?.data?.id;
          this.saveRows();
          this.convertingId = '';
          this.showSuccess('Interested dialer row moved to real leads.');
        },
        error: () => {
          this.convertingId = '';
          this.showError('Unable to create lead from dialer row.');
        },
      });
  }

  clearImportedRows() {
    if (!this.isOwner) return;

    this.rows = [];
    this.saveRows();
  }

  private importFile(file: File) {
    if (!this.isOwner) {
      this.showError('Only owner can upload lead sheets.');
      return;
    }

    const allowedExtensions = /\.(xlsx|xls|csv)$/i;
    if (!allowedExtensions.test(file.name)) {
      this.showError('Please upload an Excel or CSV file.');
      return;
    }

    this.importing = true;
    this.selectedFileName = file.name;
    const reader = new FileReader();

    reader.onload = () => {
      const workbook = XLSX.read(reader.result, { type: 'array' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const records = XLSX.utils.sheet_to_json<Record<string, any>>(sheet, {
        defval: '',
        raw: false,
      });
      const importedRows = records
        .map((record, index) =>
          this.createDialerRow(this.normalizeRecord(record), file.name, index),
        )
        .filter((row) => this.hasCallableData(row));

      this.rows = [...importedRows, ...this.rows];
      this.saveRows();
      this.importing = false;
      this.showSuccess(`${importedRows.length} dialer leads imported.`);
    };

    reader.onerror = () => {
      this.importing = false;
      this.showError('Unable to read uploaded sheet.');
    };

    reader.readAsArrayBuffer(file);
  }

  private createDialerRow(
    raw: Record<string, any>,
    batchName: string,
    index: number,
  ): DialerRow {
    const value = (...aliases: string[]) => this.getRawValue(raw, aliases);

    return {
      id: `${Date.now()}-${index}-${Math.random().toString(16).slice(2)}`,
      batchName,
      raw,
      customerName: value(...this.aliasGroups['name']),
      phone: this.cleanPhone(value(...this.aliasGroups['phone'])),
      email: value(...this.aliasGroups['email']),
      city: value(...this.aliasGroups['city']),
      notes: value(...this.aliasGroups['notes']),
      status: 'uploaded',
      interest: 'pending',
      createdAt: new Date().toISOString(),
    };
  }

  private getRawValue(raw: Record<string, any>, aliases: string[]): string {
    const entries = Object.entries(raw);
    const match = entries.find(([key]) =>
      this.matchesAliases(key, aliases),
    );

    return String(match?.[1] || '').trim();
  }

  private mapRowToCustomFields(row: DialerRow) {
    return this.customFields
      .map((field) => {
        const fieldKey = this.normalize(field.label || field.name || '');
        const value =
          row.raw[field.label || ''] ||
          row.raw[field.name || ''] ||
          this.getRawValue(row.raw, [fieldKey]) ||
          this.getKnownRowValue(row, fieldKey);

        return value
          ? {
              fieldId: field.id,
              value,
            }
          : null;
      })
      .filter(Boolean);
  }

  private getKnownRowValue(row: DialerRow, key: string): string {
    if (this.matchesAliases(key, this.aliasGroups['name'])) {
      return row.customerName;
    }
    if (this.matchesAliases(key, this.aliasGroups['phone'])) {
      return row.phone;
    }
    if (this.matchesAliases(key, this.aliasGroups['email'])) {
      return row.email;
    }
    if (this.matchesAliases(key, this.aliasGroups['city'])) {
      return row.city;
    }
    if (this.matchesAliases(key, this.aliasGroups['notes'])) {
      return row.notes;
    }

    const rawMatch = Object.entries(row.raw).find(
      ([rawKey]) => this.normalize(rawKey) === key,
    );

    return String(rawMatch?.[1] || '').trim();
  }

  private defaultLeadStatusId(): number | string {
    return (
      this.leadStatus.find((status) =>
        String(status.name || '').toLowerCase().includes('new'),
      )?.id ||
      this.leadStatus[0]?.id ||
      ''
    );
  }

  private loadRows() {
    this.rows = JSON.parse(localStorage.getItem(this.storageKey) || '[]');
  }

  private saveRows() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.rows));
  }

  private getUserList() {
    this._httpService.get(`${this.apiUrl}admin/users`).subscribe((res: any) => {
      const ownerAgent = this.getOwnerAgent();
      const agents = (res?.data || []).filter((user: any) => {
        const role = String(user?.role || user?.roleName || user?.role?.name || '').toUpperCase();
        return role === 'AGENTS' || role === 'AGENT' || !role;
      });

      this.agentList = [
        ownerAgent,
        ...agents.filter((agent: any) => String(agent.id) !== String(ownerAgent.id)),
      ];

      if (this.isOwner && !this.selectedAgentId) {
        this.selectedAgentId = String(ownerAgent.id);
      }
    });
  }

  private getOwnerAgent() {
    return {
      id: this.currentUserId || 'owner',
      name: 'Owner',
      email: localStorage.getItem('email') || '',
      role: 'OWNER',
    };
  }

  private loadCustomFields() {
    this.store
      .select(selectCustomFields)
      .pipe(take(1))
      .subscribe((fields) => {
        if (!fields?.length) {
          this.store.dispatch(loadCustomFields());
        }
      });

    this.store.select(selectCustomFields).subscribe((fields) => {
      this.customFields = fields || [];
    });
  }

  private normalize(value: string): string {
    return this._leadService
      .normalizeFieldKey(value)
      .replace(/[_./\\|()[\]{}:;,+]+/g, ' ')
      .replace(/-/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private normalizeRecord(record: Record<string, any>): Record<string, any> {
    return Object.entries(record).reduce((map: Record<string, any>, [key, value]) => {
      const normalizedKey = this.normalize(key);
      const textValue = String(value ?? '').trim();

      if (normalizedKey) {
        map[normalizedKey] = textValue;
      }

      map[key] = textValue;

      return map;
    }, {});
  }

  private matchesAliases(value: string, aliases: string[]): boolean {
    const normalizedValue = this.normalize(value);

    return aliases.some((alias) => {
      const normalizedAlias = this.normalize(alias);

      return (
        normalizedValue === normalizedAlias ||
        normalizedValue.includes(normalizedAlias) ||
        normalizedAlias.includes(normalizedValue)
      );
    });
  }

  private cleanPhone(value: string): string {
    const rawValue = String(value || '').trim();
    const digits = rawValue.replace(/\D/g, '');

    if (!digits) return rawValue;

    if (digits.length === 10) {
      return `+91${digits}`;
    }

    if (digits.length === 11 && digits.startsWith('0')) {
      return `+91${digits.slice(1)}`;
    }

    if (digits.length === 12 && digits.startsWith('91')) {
      return `+${digits}`;
    }

    if (digits.length === 14 && digits.startsWith('0091')) {
      return `+91${digits.slice(4)}`;
    }

    return rawValue.startsWith('+') ? rawValue : digits;
  }

  private hasCallableData(row: DialerRow): boolean {
    return !!(row.customerName || row.phone || row.email);
  }

  private createReportStep(
    label: string,
    value: number,
    total: number,
    className: string,
  ): DialerReportStep {
    return {
      label,
      value,
      percent: this.percent(value, total),
      className,
    };
  }

  private percent(value: number, total: number): number {
    if (!value || !total) return 0;

    return Math.round((value / total) * 100);
  }

  private showSuccess(detail: string) {
    this._messageService.add({ severity: 'success', summary: 'Success', detail });
  }

  private showError(detail: string) {
    this._messageService.add({ severity: 'error', summary: 'Error', detail });
  }
}
