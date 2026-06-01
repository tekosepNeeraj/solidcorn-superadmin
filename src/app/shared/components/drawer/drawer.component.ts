import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild,
} from '@angular/core';
import { SidebarModule } from 'primeng/sidebar';
import { ButtonModule } from 'primeng/button';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { StateService } from '../../../core/services/state/state.service';
import {
  LeadFieldRow,
  LeadService,
} from '../../../core/services/lead/lead.service';

@Component({
  selector: 'app-drawer',
  standalone: true,
  imports: [SidebarModule, ButtonModule, FormsModule, CommonModule],
  templateUrl: './drawer.component.html',
  styleUrl: './drawer.component.css',
})
export class DrawerComponent {
  @Input() visible = false;
  @Input() idLead: any;
  @Input() leadNoteListing: any[] = [];

  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() noteSaved = new EventEmitter<string>();

  infoLead: LeadFieldRow[] = [];
  infoOpen: boolean = false;
  detailsSidebar = false;
  activeTab = 'details';
  private destroy$ = new Subject<void>();

  @ViewChild('chatContainer') chatContainer!: ElementRef;

  constructor(
    private _stateService: StateService,
    private _leadService: LeadService,
  ) {}

  ngOnInit() {
    this._stateService.leadInfo$
      .pipe(takeUntil(this.destroy$))
      .subscribe((leadInfo) => {
        if (!leadInfo) {
          this.infoLead = [];
          return;
        }

        const hydratedLead = this._leadService.hydrateLeadCustomFields(leadInfo);
        this.infoLead = hydratedLead.fieldRows || [];
      });
  }

  noteOpen = false;
  noteText = '';

  close() {
    this.visibleChange.emit(false);
  }

  openNote() {
    this.noteOpen = true;
    this.scrollToBottom();
  }

  saveNote() {
    if (!this.noteText.trim()) return;

    const leadnote = {
      note: this.noteText.trim(),
      createdAt: new Date(),
    };

    this.leadNoteListing = [...(this.leadNoteListing || []), leadnote];
    this.noteSaved.emit(this.noteText.trim());

    this.noteText = '';
    this.scrollToBottom();
  }

  closeNote() {
    this.noteOpen = false;
  }

  private scrollToBottom() {
    setTimeout(() => {
      const el = this.chatContainer.nativeElement;
      el.scrollTop = el.scrollHeight;
    }, 50);
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
