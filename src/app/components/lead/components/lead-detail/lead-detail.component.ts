import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { forkJoin } from 'rxjs';
import {
  AiAutomationData,
  AiAutomationLog,
  Lead,
  LeadFieldRow,
  LeadMessageDraft,
  LeadNote,
  LeadService,
  LeadStatusOption,
  LeadTask,
} from '../../../../core/services/lead/lead.service';

@Component({
  selector: 'app-lead-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './lead-detail.component.html',
  styleUrl: './lead-detail.component.scss',
})
export class LeadDetailComponent {
  leadId = 0;
  lead: Lead | null = null;
  aiData: AiAutomationData | null = null;
  notes: LeadNote[] = [];
  messageDrafts: LeadMessageDraft[] = [];
  tasks: LeadTask[] = [];
  automationLogs: AiAutomationLog[] = [];
  scoreReasons: string[] = [];
  callTranscript = '';
  loading = false;
  savingStatus = false;
  generatingNotes = false;
  errorMessage = '';

  statusOptions: LeadStatusOption[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private leadService: LeadService,
    private messageService: MessageService,
  ) {}

  ngOnInit() {
    this.leadId = Number(this.route.snapshot.paramMap.get('id'));
    this.statusOptions = this.getStatusOptions();

    if (!this.leadId) {
      this.errorMessage = 'Lead not found.';
      return;
    }

    this.loadLeadDetail();
  }

  loadLeadDetail() {
    this.loading = true;
    this.errorMessage = '';

    forkJoin({
      lead: this.leadService.getLeadById(this.leadId),
      ai: this.leadService.getLeadAiAutomation(this.leadId),
    }).subscribe({
      next: ({ lead, ai }: any) => {
        const leadData = lead?.data ?? lead;
        const aiData: AiAutomationData = ai?.data ?? ai ?? {};
        const hydratedLead = leadData
          ? this.leadService.hydrateLeadCustomFields(leadData)
          : null;

        this.aiData = aiData;
        this.lead = hydratedLead
          ? {
              ...hydratedLead,
              ai_score: aiData?.score?.score,
              lead_temperature: aiData?.score?.temperature,
              next_follow_up_at: aiData?.followupTasks?.[0]?.dueAt,
            }
          : null;
        this.notes = this.normalizeNotes(aiData);
        this.messageDrafts = aiData?.messageDrafts ?? [];
        this.tasks = aiData?.followupTasks ?? [];
        this.automationLogs = aiData?.automationLogs ?? [];
        this.scoreReasons = aiData?.score?.scoreReasons ?? [];
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Unable to load lead AI automation details.';
      },
    });
  }

  updateLeadStatus(status: string) {
    if (!this.lead || !status) return;

    this.savingStatus = true;
    this.leadService
      .updateSmartLeadStatus(this.leadId, status)
      .subscribe({
        next: () => {
          this.savingStatus = false;
          this.showSuccessToaster('Lead status updated.');
          this.loadLeadDetail();
        },
        error: () => {
          this.savingStatus = false;
          this.showErrorToaster('Unable to update lead status.');
        },
      });
  }

  generateAiNotes() {
    const transcript = this.callTranscript.trim();

    if (!transcript) {
      this.showErrorToaster('Please add a call transcript first.');
      return;
    }

    this.generatingNotes = true;
    this.leadService.addCallTranscript(this.leadId, transcript, this.lead || undefined).subscribe({
      next: () => {
        this.generatingNotes = false;
        this.callTranscript = '';
        this.showSuccessToaster('AI notes generated.');
        this.loadLeadDetail();
      },
      error: () => {
        this.generatingNotes = false;
        this.showErrorToaster('Unable to generate AI notes.');
      },
    });
  }

  viewEmailLogs() {
    document.getElementById('message-drafts')?.scrollIntoView({ behavior: 'smooth' });
  }

  viewFollowUpTasks() {
    document
      .getElementById('follow-up-tasks')
      ?.scrollIntoView({ behavior: 'smooth' });
  }

  goBack() {
    this.router.navigate(['/leads']);
  }

  get displayName(): string {
    return this.leadService.getLeadDisplayName(this.lead);
  }

  get currentStatus(): string {
    return String(this.lead?.statusId ?? (this.lead?.status as any)?.id ?? '');
  }

  get fieldRows(): LeadFieldRow[] {
    return this.lead?.fieldRows || [];
  }

  private showSuccessToaster(message: string) {
    this.messageService.add({
      severity: 'success',
      summary: 'Success',
      detail: message,
    });
  }

  private showErrorToaster(message: string) {
    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: message,
    });
  }

  getStatusName(status: any): string {
    if (!status) return '-';
    if (typeof status === 'object') return status.name || '-';

    return (
      this.statusOptions.find(
        (option) => String(option.id) === String(status),
      )?.name || String(status)
    );
  }

  private normalizeNotes(aiData: AiAutomationData): LeadNote[] {
    const notes = aiData?.notes ?? [];
    const latestNote = aiData?.latestNote;

    if (!latestNote) return notes;

    const exists = notes.some((note) => note.id && note.id === latestNote.id);

    return exists ? notes : [latestNote, ...notes];
  }

  private getStatusOptions(): LeadStatusOption[] {
    const features = JSON.parse(localStorage.getItem('features') || '{}');
    const leadStatuses = JSON.parse(localStorage.getItem('leadStatuses') || '[]');

    return features?.leadStatuses?.length ? features.leadStatuses : leadStatuses;
  }
}
