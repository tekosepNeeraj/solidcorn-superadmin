import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { MessageService } from 'primeng/api';

import intlTelInput from 'intl-tel-input';

import { InputTextModule } from 'primeng/inputtext';
import { KeyFilterModule } from 'primeng/keyfilter';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { BreadcrumbComponent } from '../../../../shared/components/breadcrumb/breadcrumb.component';
import { BreadcrumbService } from '../../../../core/services/breadcrumb/breadcrumb.service';
import { HeaderService } from '../../../../core/services/header/header.service';
import { HttpService } from '../../../../core/services/http/http.service';
import { environment } from '../../../../../environments/environment';
import { JsonService } from '../../../../core/services/json/json.service';
import { StateService } from '../../../../core/services/state/state.service';
import { OpendialogService } from '../../../../shared/services/dialog/opendialog.service';
import { FormErrorsComponent } from '../../../../shared/components/form-errors/form-errors.component';
import { StatuscolorleadDirective } from '../../../../shared/directive/leadstatus/statuscolorlead.directive';
import {SingleSpaceDirective} from '../../../../shared/directive/spaces/single-space.directive'
import { NoSpaceDirective } from '../../../../shared/directive/spaces/no-space.directive';
import { BodyComponent } from '../../../../shared/components/layouts/body/body.component';
import { selectCustomFields } from '../../../../core/store/custom-fields/custom-fields.selectors';
import { Store } from '@ngrx/store';


@Component({
  selector: 'app-addleads',
  standalone: true,
  imports: [
    RouterLink,
    ReactiveFormsModule,
    CommonModule,
    ButtonComponent,
    BreadcrumbComponent,
    FormErrorsComponent,
    StatuscolorleadDirective,
    InputTextModule,
    KeyFilterModule,
    SingleSpaceDirective,
    NoSpaceDirective,
    BodyComponent,

  ],
  templateUrl: './addleads.component.html',
  styleUrl: './addleads.component.css',
})
export class AddleadsComponent {
  leadForm!: FormGroup;
  submitted = false;
  formStatus: boolean = true;
  breadcrumb: any[] = [];
  leadFormList: any[] = [];
  apiUrl: string = environment.apiUrl;
  customFields: any[] = [];
  fields: any[] = [];
  leadId: number = 0;
  leads: any = [];
  btnName: string = 'Save Lead';
  leadStatus: any = [];
  leadLimit: number = 0;
  totalLead: number = 0;
  phoneInstances: Record<string, any> = {};
  products: any[] = [];
  toastAlreadyShown: boolean = false;

  constructor(
    private fb: FormBuilder,
    private _router: Router,
    private _httpService: HttpService,
    private _messageService: MessageService,
    private _jsonService: JsonService,
    private _opendialog: OpendialogService,
    private _stateService: StateService,

  ) {}

  get f() {
    return this.leadForm.controls;
  }

  ngOnInit() {
    this.leadForm = this.fb.group({});
    this.customFieldsRecord();
    const features = JSON.parse(localStorage.getItem('features') || '{}');
    const leadStatuses = JSON.parse(
      localStorage.getItem('leadStatuses') || '[]',
    );

    this.leadLimit = features.limits.leads.perDayLimit;
    this.leadStatus = leadStatuses;

    const nav = this._router.getCurrentNavigation();
    this.leads = nav?.extras.state?.['leads'] ?? history.state['leads'] ?? null;
    this.leadId =
      nav?.extras.state?.['leadId'] ?? history.state['leadId'] ?? null;

    if (this.leads?.customFieldValues?.length) {
      this.btnName = 'Update Lead';
      this.initEditForm(this.leads.customFieldValues);
    } 

    this.getLimits();
    this.getProducts();
  }

  onSubmit() {
    this.submitted = true;

    // phone validation
    this.fields.forEach((field) => {
      if (field.type === 'phone') {
        this.validatePhone(field.name);
      }
    });

    // stop if form invalid
    if (this.leadForm.invalid) {
      return;
    }

    const payload = {
      ...(Number(this.leadForm.value.assetId) > 0 && {
        assetId: Number(this.leadForm.value.assetId),
      }),

      status: Number(this.leadForm.value.lead_status),

      customFields: this.fields
        .map((field) => {
          let value = this.leadForm.value[field.name];

          // phone formatting
          if (field.type === 'phone') {
            const instance = this.phoneInstances[field.name];

            if (instance && instance.isValidNumber()) {
              value = instance.getNumber();
            } else {
              this.showErrorToaster('Invalid phone number');
              return null;
            }
          }

          return {
            fieldId: field.id,
            value: value ?? null,
          };
        })
        .filter(Boolean), // remove null values
    };

    // Lead limit check only for NEW lead
    if (!this.leads && this.totalLead > this.leadLimit) {
      this.openDialog();
      return;
    }

    // single method for add/edit
    this.submitLead(payload);
  }

  getProducts() {
    this._httpService.get(`${this.apiUrl}admin/products`).subscribe((res) => {
      this.products = res.data;
    });
  }

  isInvalid(controlName: string): boolean {
    const control = this.leadForm.get(controlName);
    return !!(
      control &&
      control.invalid &&
      (control.touched || control.dirty || this.submitted)
    );
  }

  handleInput(fieldName: string, type: string): void {
    const control = this.leadForm.get(fieldName);
    if (!control || !control.value) return;

    let value = control.value;

    if (type === 'email') {
      // \s matches any whitespace; g replaces all occurrences
      value = value.replace(/\s+/g, '');
    } else if (type === 'text') {
      // Replaces 2+ spaces with 1, and prevents a space at the very start
      value = value.replace(/\s\s+/g, ' ').trimStart();
    }

    control.setValue(value, { emitEvent: false });
  }

  handleAction(action: string, event: Event) {
    switch (action) {
      case 'save':
        this.onSubmit();
        break;
      case 'cancel':
        this.goBack();
        break;

      default:
        console.warn('Unknown action');
    }
  }

  initializePhoneInputs() {
    setTimeout(() => {
      this.fields.forEach((field) => {
        if (field.type === 'phone') {
          const input = document.querySelector(
            `#phone-${field.name}`,
          ) as HTMLInputElement;

          if (input && !this.phoneInstances[field.name]) {
            const iti = intlTelInput(input, {
              initialCountry: 'auto',
              separateDialCode: true,
              nationalMode: false,
              autoPlaceholder: 'polite',
              formatOnDisplay: true,
              strictMode: true,
              loadUtils: () => import('intl-tel-input/build/js/utils.js'),

              geoIpLookup: (callback) => {
                fetch('https://ipapi.co/json/')
                  .then((res) => res.json())
                  .then((data) => {
                    callback(data.country_code.toLowerCase());
                  })
                  .catch(() => {
                    callback('in');
                  });
              },
            });

            this.phoneInstances[field.name] = iti;

            iti.promise.then(() => {
              this.validatePhone(field.name);
            });

            input.addEventListener('keyup', () => {
              this.validatePhone(field.name);
            });

            input.addEventListener('blur', () => {
              this.validatePhone(field.name);
            });

            input.addEventListener('countrychange', () => {
              this.validatePhone(field.name);
            });
          }
        }
      });
    }, 300);
  }

  validatePhone(fieldName: string) {
    const control = this.leadForm.get(fieldName);
    const instance = this.phoneInstances[fieldName];

    if (!control || !instance) return;

    if (!control.value) {
      control.setErrors(
        control.hasError('required') ? { required: true } : null,
      );
      return;
    }

    if (instance.isValidNumber()) {
      control.setErrors(null);
    } else {
      control.setErrors({ invalidPhone: true });
    }
  }

  buildForm(fields: any[]) {
    const group: Record<string, FormControl> = {};

    fields.forEach((field) => {
      const validators = [];

      if (field.isRequired) {
        validators.push(Validators.required);
      }

      switch (field.type) {
        case 'email':
          validators.push(
            Validators.pattern(
              /^(?!.*\.\.)([A-Za-z0-9._%+-]+)@[A-Za-z0-9-]+(\.[A-Za-z]{2,})+$/,
            ),
          );
          break;

        case 'number':
          validators.push(Validators.pattern(/^[0-9]+$/));
          break;

        case 'text':
          if (field.validation?.min != null) {
            validators.push(Validators.minLength(field.validation.min));
          }
          if (field.validation?.max != null) {
            validators.push(Validators.maxLength(field.validation.max));
          }
          break;

        case 'phone':
          break;
      }

      group[field.name] = new FormControl('', validators);
    });

    group['lead_status'] = new FormControl('', Validators.required);
    group['assetId'] = new FormControl('');
    this.leadForm = this.fb.group(group);

    this.initializePhoneInputs();
  }

  getLimits() {
    this.totalLead = Number(localStorage.getItem('totalLead'));
  }

  submitLead(data: any) {
    const request = this.leads
      ? this._httpService.put(`${this.apiUrl}admin/leads/`, this.leadId, data)
      : this._httpService.post(`${this.apiUrl}admin/leads`, data);

    request.subscribe({
      next: (res: any) => {
        this.showSuccessToaster(res.message);

        this._router.navigate(['/leads']);
      },

      error: (err) => {
        this.showErrorToaster(err?.error?.message || 'Something went wrong');
      },
    });
  }

  goBack() {
    this._router.navigate(['/leads']);
  }

  loadFormSchema(fdata: any[]) {
    this.fields = fdata || [];
    this.buildForm(fdata);
  }

  getFormlist() {
    this._httpService
      .get(`${this.apiUrl}admin/custom-fields`)
      .subscribe((res: any) => {
        this.customFields = res.data || [];
      });
  }

  private initEditForm(customFieldValues: any[]) {
    if (!this.leadForm) return;

    const patchObject: any = {};

    customFieldValues.forEach((cf: any) => {
      const fieldName = cf.field?.name;
      const fieldValue = cf.value;

      if (fieldName && this.leadForm.controls[fieldName]) {
        patchObject[fieldName] = fieldValue;
      }
    });

    // patch dynamic values
    this.leadForm.patchValue({
      ...patchObject,
      lead_status: this.leads?.statusId || '',
      assetId: this.leads?.productId || '',
    });

    // phone inputs patch
    setTimeout(() => {
      customFieldValues.forEach((cf: any) => {
        if (cf.field?.type === 'phone' && cf.value) {
          const instance = this.phoneInstances[cf.field.name];
          if (instance) {
            instance.setNumber(cf.value);
          }
        }
      });
    }, 500);
  }

  openDialog() {
    this._opendialog.openUpgradeDialog();
  }

  customFieldsRecord() {
    this._httpService
      .get(`${this.apiUrl}admin/custom-fields`)
      .subscribe((res: any) => {
        this.buildForm(res.data);
        this.fields = res.data;

        if (this.leads?.customFieldValues?.length) {
          this.initEditForm(this.leads.customFieldValues);
        }
      });
  }

  showErrorToaster(message: string) {
    if (this.toastAlreadyShown) return;
    this.toastAlreadyShown = true;

    this._messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: message,
    });
  }
  showSuccessToaster(message: string) {
    this._messageService.add({
      severity: 'success',
      summary: 'Success',
      detail: message,
    });
  }
}
