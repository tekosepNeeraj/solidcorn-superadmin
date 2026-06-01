import { CommonModule } from '@angular/common';
import { Component, Input, SimpleChanges } from '@angular/core';
import { LeadstatusPipe } from '../../../pipe/leadstaus/leadstatus.pipe';
import { LeadService } from '../../../../core/services/lead/lead.service';

@Component({
  selector: 'app-recentlist',
  standalone: true,
  imports: [CommonModule, LeadstatusPipe],
  templateUrl: './recentlist.component.html',
  styleUrl: './recentlist.component.css',
})
export class RecentlistComponent {
  @Input() recentList: any = [];
  recentLads: any = [];
  dynamicHeaders: any = [];

  constructor(private _leadService: LeadService) {}

  ngOnInit(): void {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['recentList'] && changes['recentList'].currentValue) {
      this.recentLads = this.normalizeRecentLeads(
        changes['recentList'].currentValue,
      );
      this.buildHeader(this.recentLads);
    }
  }

  private normalizeRecentLeads(records: any): any[] {
    const leads = Array.isArray(records)
      ? records
      : records?.leads || records?.orders || [];

    return leads.slice(0, 8).map((lead: any) => {
      const customFields =
        lead.customFields ||
        lead.fieldMap ||
        this._leadService.buildFieldMap(lead.customFieldValues || []);

      return {
        ...lead,
        customFields,
        displayCreatedBy: this.getCreatedBy(lead),
        displayStatus: this.getStatus(lead),
      };
    });
  }

  buildHeader(data: any) {
    if (data?.length) {
      this.dynamicHeaders = Array.from(
        new Set(
          data.flatMap((lead: any) => Object.keys(lead.customFields || {})),
        ),
      ).slice(0, 5);
    } else {
      this.dynamicHeaders = [];
    }
  }

  private getCreatedBy(lead: any): string {
    const creator = lead?.createdBy || lead?.createdByUser || lead?.user;

    if (typeof creator === 'string') return creator;

    return (
      creator?.name ||
      creator?.fullName ||
      creator?.email ||
      lead?.createdByName ||
      '-'
    );
  }

  private getStatus(lead: any): string {
    if (typeof lead?.status === 'string') return lead.status;

    return lead?.status?.name || lead?.statusName || '-';
  }
}
