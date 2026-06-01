import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { FormErrorsComponent } from '../../../shared/components/form-errors/form-errors.component';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { CommonModule, Location } from '@angular/common';
import { EditorModule } from 'primeng/editor';
import { BodyComponent } from '../../../shared/components/layouts/body/body.component';
import { HttpService } from '../../../core/services/http/http.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    FormErrorsComponent,
    ProgressSpinnerModule,
    ButtonComponent,
    CommonModule,
    EditorModule,
    BodyComponent,
  ],
  templateUrl: './page.component.html',
  styleUrl: './page.component.css',
})
export class PageComponent implements OnInit {
  industryId: number = 0;
  btnLabel: string = 'Save';
  btnAction: string = 'save';
  submitted: boolean = false;
  loading: boolean = false;
  pageRecords: any = [];
  private apiUrl = environment.apiUrl;

  pageForm = this.fb.group({
    title: ['', Validators.required],
    subtitle: ['', Validators.required],
    description: ['', Validators.required],
    videoUrl: ['', Validators.required],
  });

  constructor(
    private _router: Router,
    private fb: FormBuilder,
    private _httpService: HttpService,
    private _messageService: MessageService,
    private _location: Location,
  ) {}

  get f() {
    return this.pageForm.controls;
  }

  ngOnInit() {
    const nav = this._router.getCurrentNavigation();
    this.industryId =
      nav?.extras.state?.['industryId'] ?? history.state['industryId'] ?? null;

    if (this.industryId) {
      this.getPageRecord(this.industryId);
    }
  }

  getPageRecord(id: number) {
    this._httpService
      .get(`${this.apiUrl}admin/industries/${id}/page`)
      .subscribe((res: any) => {
        if (res) {
          this.setForm(res.data);
        }
      });
  }

  setForm(data: any) {
    this.pageForm.patchValue({
      title: data.title,
      subtitle: data.subtitle,
      videoUrl: data.videoUrl,
      description: data.description,
    });
  }

  handleAction(action: string, event: Event) {
    console.log('dmvbcsejchj', action);
    switch (action) {
      case 'save':
        this.saveIndustryPage();
        break;
      case 'cancel':
        this.redirectToIndustry();
        break;
      case 'edit':
        // this.submitProduct();

        break;
      default:
        console.warn('Unknown action');
    }
  }

  saveIndustryPage() {
    if (this.pageForm.invalid) {
      this.pageForm.markAllAsTouched();
      return;
    }
    this._httpService
      .post(
        `${this.apiUrl}admin/industries/${this.industryId}/page`,
        this.pageForm.value,
      )
      .subscribe((res: any) => {
        if (res) {
          console.log(res);
          this.showSuccessToaster(res.message);
          this.setForm(this.pageForm.value);
        }
      });
  }

  redirectToIndustry() {
    this._location.back();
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
