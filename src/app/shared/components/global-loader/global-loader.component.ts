import { Component } from '@angular/core';
import { StateService } from '../../../core/services/state/state.service';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-global-loader',
  standalone: true,
  imports: [ProgressSpinnerModule,CommonModule],
  template: `
    <div class="loader-backdrop" *ngIf="loader$ | async">
      <p-progressSpinner strokeWidth="4"></p-progressSpinner>
    </div>
  `,
  styleUrl: './global-loader.component.css'
})
export class GlobalLoaderComponent {
    loader$ = this.state.loader$;
  constructor(private state: StateService) {}

}
