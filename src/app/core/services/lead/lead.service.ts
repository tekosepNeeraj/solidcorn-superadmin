import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from '../http/http.service';
import { environment } from '../../../../environments/environment';

export type LeadTemperature = 'hot' | 'warm' | 'cold';

export type SmartLeadStatus =
  | 'new'
  | 'contacted'
  | 'interested'
  | 'follow_up'
  | 'not_interested'
  | 'converted'
  | 'lost';

export interface Lead {
  id: number;
  status?: SmartLeadStatus | string;
  statusId?: number;
  ai_score?: number;
  lead_temperature?: LeadTemperature | string;
  next_follow_up_at?: string | null;
  createdAt?: string;
  customFieldValues?: CustomFieldValue[];
  fieldMap?: Record<string, any>;
  fieldRows?: LeadFieldRow[];
  [key: string]: any;
}

export interface LeadStatusOption {
  id: number | string;
  name: string;
  [key: string]: any;
}

export interface CustomField {
  id?: number;
  name?: string;
  label?: string;
  type?: string;
  isRequired?: boolean;
  isForCustomer?: boolean;
  options?: any[];
  [key: string]: any;
}

export interface CustomFieldValue {
  id?: number;
  value?: any;
  field?: CustomField;
  fieldId?: number;
  [key: string]: any;
}

export interface LeadFieldRow {
  key: string;
  label: string;
  value: any;
  type?: string;
}

export interface LeadNote {
  id?: number;
  note?: string;
  noteType?: string;
  summary?: string;
  sentiment?: string;
  intent?: string;
  next_action?: string;
  nextAction?: string;
  suggestedStatus?: string;
  confidenceScore?: number;
  created_at?: string;
  createdAt?: string;
}

export interface LeadMessageDraft {
  id?: number;
  channel?: string;
  recipient?: string;
  to_email?: string;
  subject?: string;
  message?: string;
  status?: string;
  created_at?: string;
  createdAt?: string;
}

export interface LeadTask {
  id?: number;
  title?: string;
  description?: string;
  due_at?: string;
  dueAt?: string;
  priority?: string;
  status?: string;
}

export interface LeadDetailResponse {
  lead: Lead;
  notes: LeadNote[];
  emails: LeadMessageDraft[];
  tasks: LeadTask[];
}

export interface AiScore {
  id?: number;
  entityType?: string;
  entityId?: string | number;
  industryType?: string;
  score?: number;
  temperature?: LeadTemperature | string;
  scoreReasons?: string[];
  contextData?: Record<string, any>;
  createdAt?: string;
  updatedAt?: string;
}

export interface AiAutomationLog {
  id?: number;
  triggerType?: string;
  status?: string;
  inputPayload?: Record<string, any>;
  createdAt?: string;
  [key: string]: any;
}

export interface AiAutomationData {
  entityType?: string;
  entityId?: string | number;
  score?: AiScore | null;
  latestNote?: LeadNote | null;
  notes?: LeadNote[];
  followupTasks?: LeadTask[];
  messageDrafts?: LeadMessageDraft[];
  automationLogs?: AiAutomationLog[];
}

export interface RunAiAutomationPayload {
  triggerType: 'entity_created' | 'status_changed' | 'call_transcript_added';
  entityType: string;
  entityId: number | string;
  industryType?: string;
  status?: string;
  oldStatus?: string;
  newStatus?: string;
  transcript?: string;
  customerName?: string;
  email?: string;
  phone?: string;
  productOrService?: string;
  budget?: string | number | null;
  city?: string;
  notes?: string;
  contextData?: Record<string, any>;
}

@Injectable({
  providedIn: 'root',
})
export class LeadService {
  private readonly apiUrl: string = environment.apiUrl;

  constructor(private _httpService: HttpService) {}

  getSmartLeads(): Observable<any> {
    return this._httpService.get(`${this.apiUrl}admin/leads`);
  }

  createSmartLead(payload: Partial<Lead>): Observable<any> {
    return this._httpService.post(`${this.apiUrl}admin/leads`, payload);
  }

  getSmartLeadDetail(id: number): Observable<any> {
    return this.getLeadById(id);
  }

  getLeadById(id: number): Observable<any> {
    return this._httpService.get(`${this.apiUrl}admin/leads/${id}`);
  }

  getLeadAiAutomation(id: number): Observable<any> {
    return this._httpService.get(
      `${this.apiUrl}admin/ai-automation/entity/lead/${id}`,
    );
  }

  updateSmartLeadStatus(
    id: number,
    status: SmartLeadStatus | string | number,
  ): Observable<any> {
    return this._httpService.put(`${this.apiUrl}admin/leads/`, id, { status });
  }

  runAiAutomation(payload: RunAiAutomationPayload): Observable<any> {
    return this._httpService.post(
      `${this.apiUrl}admin/ai-automation/run`,
      payload,
    );
  }

  addCallTranscript(id: number, transcript: string, lead?: Lead): Observable<any> {
    return this.runAiAutomation(
      this.buildAutomationPayloadFromLead('call_transcript_added', lead, {
        entityId: id,
        transcript,
      }),
    );
  }

  normalizeFieldKey(value: string | undefined | null): string {
    return String(value || '').trim().toLowerCase();
  }

  getCustomFieldColumns(fields: CustomField[] = []): LeadFieldRow[] {
    return fields.map((field) => ({
      key: this.normalizeFieldKey(field.name),
      label: field.label || field.name || 'Field',
      value: '',
      type: field.type,
    }));
  }

  buildFieldMap(
    customFieldValues: CustomFieldValue[] = [],
  ): Record<string, any> {
    return customFieldValues.reduce((map: Record<string, any>, item) => {
      const key = this.normalizeFieldKey(item?.field?.name);
      const labelKey = this.normalizeFieldKey(item?.field?.label);

      if (key) {
        map[key] = item?.value ?? '';
      }

      if (labelKey) {
        map[labelKey] = item?.value ?? '';
      }

      return map;
    }, {});
  }

  buildFieldRows(
    customFieldValues: CustomFieldValue[] = [],
    fields: CustomField[] = [],
  ): LeadFieldRow[] {
    const fieldMap = this.buildFieldMap(customFieldValues);

    if (fields.length) {
      return fields.map((field) => {
        const key = this.normalizeFieldKey(field.name);

        return {
          key,
          label: field.label || field.name || 'Field',
          value: fieldMap[key] ?? '-',
          type: field.type,
        };
      });
    }

    return customFieldValues
      .map((item) => {
        const key = this.normalizeFieldKey(item?.field?.name);

        return {
          key,
          label: item?.field?.label || item?.field?.name || 'Field',
          value: item?.value ?? '-',
          type: item?.field?.type,
        };
      })
      .filter((item) => !!item.key);
  }

  hydrateLeadCustomFields(lead: Lead, fields: CustomField[] = []): Lead {
    const customFieldValues = lead?.customFieldValues || [];

    return {
      ...lead,
      fieldMap: this.buildFieldMap(customFieldValues),
      fieldRows: this.buildFieldRows(customFieldValues, fields),
    };
  }

  getLeadDisplayName(lead: Lead | null | undefined): string {
    if (!lead) return 'Lead';

    const fieldMap = lead.fieldMap || this.buildFieldMap(lead.customFieldValues);

    return (
      fieldMap['customer name'] ||
      fieldMap['customer_name'] ||
      fieldMap['name'] ||
      fieldMap['full_name'] ||
      fieldMap['full name'] ||
      fieldMap['manager_name'] ||
      fieldMap['manager name'] ||
      fieldMap['email'] ||
      `Lead #${lead.id}`
    );
  }

  getFieldValueByAliases(
    lead: Lead | null | undefined,
    aliases: string[],
  ): any {
    if (!lead) return '';

    const fieldMap = lead.fieldMap || this.buildFieldMap(lead.customFieldValues);
    const normalizedAliases = aliases.map((alias) =>
      this.normalizeFieldKey(alias),
    );
    const directValue = normalizedAliases
      .map((alias) => fieldMap[alias])
      .find((value) => value !== undefined && value !== null && value !== '');

    if (directValue !== undefined) return directValue;

    const fieldMatch = (lead.customFieldValues || []).find((item) => {
      const type = this.normalizeFieldKey(item?.field?.type);
      const name = this.normalizeFieldKey(item?.field?.name);
      const label = this.normalizeFieldKey(item?.field?.label);

      return normalizedAliases.some(
        (alias) => alias === type || alias === name || alias === label,
      );
    });

    return fieldMatch?.value ?? '';
  }

  buildAutomationPayloadFromLead(
    triggerType: RunAiAutomationPayload['triggerType'],
    lead: Lead | null | undefined,
    overrides: Partial<RunAiAutomationPayload> = {},
  ): RunAiAutomationPayload {
    const hydratedLead = lead ? this.hydrateLeadCustomFields(lead) : null;
    const customFields = (hydratedLead?.customFieldValues || []).map((item) => ({
      fieldId: item?.field?.id || item?.fieldId,
      key: item?.field?.name,
      label: item?.field?.label,
      type: item?.field?.type,
      value: item?.value,
    }));
    const customFieldsByKey = this.buildFieldMap(
      hydratedLead?.customFieldValues || [],
    );
    const statusName =
      typeof hydratedLead?.status === 'object'
        ? (hydratedLead.status as any)?.name
        : hydratedLead?.status || hydratedLead?.statusId;
    const company = hydratedLead?.['company'];
    const asset = hydratedLead?.['asset'];
    const product = hydratedLead?.['product'];
    const industryId =
      company?.industryId ||
      company?.industry?.id ||
      hydratedLead?.['industryId'] ||
      overrides.industryType ||
      '';

    return {
      triggerType,
      entityType: 'lead',
      entityId: overrides.entityId || hydratedLead?.id || '',
      industryType: String(industryId || ''),
      status: String(statusName || ''),
      customerName: this.getFieldValueByAliases(hydratedLead, [
        'customer name',
        'customer_name',
        'name',
        'full name',
        'full_name',
      ]),
      email: this.getFieldValueByAliases(hydratedLead, [
        'email',
        'email address',
      ]),
      phone: this.getFieldValueByAliases(hydratedLead, [
        'phone',
        'mobile',
        'contact',
        'whatsapp',
      ]),
      productOrService:
        asset?.name ||
        product?.name ||
        this.getFieldValueByAliases(hydratedLead, [
          'product',
          'service',
          'product or service',
          'requirement',
        ]),
      budget: this.getFieldValueByAliases(hydratedLead, [
        'budget',
        'price',
        'amount',
      ]),
      city: this.getFieldValueByAliases(hydratedLead, [
        'city',
        'location',
      ]),
      notes: this.getFieldValueByAliases(hydratedLead, [
        'notes',
        'note',
        'message',
        'requirement',
      ]),
      contextData: {
        companyId: hydratedLead?.['companyId'],
        industryId: String(industryId || ''),
        statusId: hydratedLead?.statusId,
        statusName,
        productId: hydratedLead?.['assetId'] || hydratedLead?.['productId'],
        productName: asset?.name || product?.name,
        customFields,
        customFieldsByKey,
        ...(overrides.contextData || {}),
      },
      ...overrides,
    };
  }
}
