import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  CdkDragDrop,
  DragDropModule,
  moveItemInArray,
} from '@angular/cdk/drag-drop';
import { MessageService } from 'primeng/api';
import { Store } from '@ngrx/store';
import { environment } from '../../../environments/environment';
import { HttpService } from '../../core/services/http/http.service';
import { ConfirmService } from '../../shared/services/alert/confirmation.service';
import { AutoslugDirective } from '../../shared/directive/slug/autoslug.directive';
import { loadCustomFields } from '../../core/store/custom-fields/custom-fields.actions';

@Component({
  selector: 'app-customfield',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    AutoslugDirective,
    DragDropModule,
  ],
  templateUrl: './customfield.component.html',
  styleUrl: './customfield.component.css',
})
export class CustomfieldComponent {
  customFieldForm!: FormGroup;
  readonly apiUrl: string = environment.apiUrl;
  readonly userCustomFieldsEndpoint = `${this.apiUrl}admin/custom-fields`;
  readonly fieldTypes: string[] = [
    'text',
    'phone',
    'number',
    'radio',
    'select',
    'date',
    'email',
  ];

  loading = false;
  saving = false;

  constructor(
    private fb: FormBuilder,
    private _httpService: HttpService,
    private _messageService: MessageService,
    private _alertService: ConfirmService,
    private store: Store,
  ) {
    this.customFieldForm = this.fb.group({
      userCustomFields: this.fb.array([]),
    });
  }

  ngOnInit() {
    this.getCustomFields();
  }

  get userCustomFields() {
    return this.customFieldForm.get('userCustomFields') as FormArray;
  }

  getCustomFields() {
    this.loading = true;
    this._httpService.get(this.userCustomFieldsEndpoint).subscribe({
      next: (res: any) => {
        this.loading = false;
        this.patchUserCustomFields(res?.data || []);
      },
      error: () => {
        this.loading = false;
        this.showErrorToaster('Unable to load custom fields.');
      },
    });
  }

  patchUserCustomFields(fields: any[]) {
    this.userCustomFields.clear();

    fields
      .sort((a, b) => (a.orderNumber || 0) - (b.orderNumber || 0))
      .forEach((field) =>
        this.userCustomFields.push(this.createFieldGroup(field)),
      );
  }

  addCustomField() {
    this.userCustomFields.push(
      this.createFieldGroup({
        type: 'text',
        isRequired: true,
        isForCustomer: true,
        orderNumber: this.userCustomFields.length + 1,
        validation: { min: 3, max: 20 },
        options: [],
      }),
    );
  }

  createFieldGroup(field: any = {}): FormGroup {
    const type = field.type || 'text';
    const group = this.fb.group({
      id: [field.id || null],
      label: [field.label || '', Validators.required],
      type: [type, Validators.required],
      name: [field.name || '', Validators.required],
      orderNumber: [field.orderNumber || this.userCustomFields.length + 1],
      isRequired: [field.isRequired ?? true],
      isForCustomer: [field.isForCustomer ?? true],
      options: this.fb.array([]),
    }) as FormGroup;

    this.setTypeControls(group, type, field.validation);
    this.patchOptions(group, field.options || []);

    group.get('type')?.valueChanges.subscribe((value) => {
      this.setTypeControls(group, value || 'text');
    });

    return group;
  }

  setTypeControls(group: FormGroup, type: string, validation?: any) {
    this.removeControlIfExists(group, 'min');
    this.removeControlIfExists(group, 'max');
    this.removeControlIfExists(group, 'pattern');

    if (type === 'text' || type === 'phone' || type === 'number') {
      group.addControl(
        'min',
        new FormControl(validation?.min ?? this.getDefaultMin(type)),
      );
      group.addControl(
        'max',
        new FormControl(validation?.max ?? this.getDefaultMax(type)),
      );
    }

    if (type === 'email') {
      group.addControl(
        'pattern',
        new FormControl(
          validation?.pattern ||
            '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$',
        ),
      );
    }

    if (type !== 'select' && type !== 'radio') {
      this.getDropdownOptions(group).clear();
    }
  }

  removeControlIfExists(group: FormGroup, controlName: string) {
    if (group.get(controlName)) {
      group.removeControl(controlName);
    }
  }

  getDefaultMin(type: string): number {
    switch (type) {
      case 'number':
        return 10000;
      case 'phone':
        return 8;
      case 'text':
        return 3;
      default:
        return 0;
    }
  }

  getDefaultMax(type: string): number {
    switch (type) {
      case 'number':
        return 60000;
      case 'phone':
        return 12;
      case 'text':
        return 20;
      default:
        return 0;
    }
  }

  getDropdownOptions(field: AbstractControl) {
    return (field as FormGroup).get('options') as FormArray;
  }

  patchOptions(group: FormGroup, options: any[]) {
    const optionsArray = this.getDropdownOptions(group);
    optionsArray.clear();

    options.forEach((option) => {
      optionsArray.push(
        this.fb.group({
          label: [option.label || option.value || ''],
          value: [option.value || option.label || ''],
        }),
      );
    });
  }

  addDropdownOption(field: AbstractControl) {
    this.getDropdownOptions(field).push(
      this.fb.group({
        label: [''],
        value: [''],
      }),
    );
  }

  removeDropdownOption(field: AbstractControl, index: number) {
    this.getDropdownOptions(field).removeAt(index);
  }

  toggleRequired(
    index: number,
    status: boolean,
    target: 'isRequired' | 'isForCustomer',
  ) {
    const fieldGroup = this.userCustomFields.at(index) as FormGroup;
    fieldGroup.get(target)?.setValue(status);
  }

  dropField(event: CdkDragDrop<any[]>) {
    moveItemInArray(
      this.userCustomFields.controls,
      event.previousIndex,
      event.currentIndex,
    );
    this.updateOrderNumbers();
    this.userCustomFields.updateValueAndValidity();
  }

  updateOrderNumbers() {
    this.userCustomFields.controls.forEach((control: any, index: number) => {
      control.get('orderNumber')?.setValue(index + 1);
    });
  }

  removeCustomField(event: Event, index: number, field: any) {
    this._alertService.delete(
      event,
      {
        data: field.id,
        header: 'Delete Custom Field',
        message: `Are you sure you want to delete <b>${field.label || 'this field'}</b>?`,
        acceptLabel: 'Delete',
      },
      () => {
        if (field.id) {
          this.deleteField(field.id);
        } else {
          this.userCustomFields.removeAt(index);
          this.updateOrderNumbers();
        }
      },
    );
  }

  deleteField(fieldId: number) {
    this._httpService
      .delete(`${this.userCustomFieldsEndpoint}/`, fieldId)
      .subscribe({
        next: (res: any) => {
          this.showSuccessToaster(res?.message || 'Custom field deleted.');
          this.refreshCustomFields();
        },
        error: () => {
          this.showErrorToaster('Unable to delete custom field.');
        },
      });
  }

  onSubmit() {
    if (this.customFieldForm.invalid) {
      this.customFieldForm.markAllAsTouched();
      this.showErrorToaster('Please complete required field details.');
      return;
    }

    this.saving = true;
    this.updateOrderNumbers();

    const values = this.customFieldForm.getRawValue().userCustomFields || [];
    const existingFields = values.filter((field: any) => field.id);
    const newFields = values.filter((field: any) => !field.id);
    const requests: any[] = [];

    existingFields.forEach((field: any) => {
      const { id, ...fieldData } = field;
      requests.push(
        this._httpService.patchSec(
          `${this.userCustomFieldsEndpoint}/`,
          id,
          this.transformField(fieldData),
        ),
      );
    });

    newFields.forEach((field: any) => {
      requests.push(
        this._httpService.post(
          this.userCustomFieldsEndpoint,
          this.transformField(field),
        ),
      );
    });

    if (!requests.length) {
      this.saving = false;
      return;
    }

    let completed = 0;
    let failed = false;

    requests.forEach((request) => {
      request.subscribe({
        next: () => {
          completed += 1;
          if (completed === requests.length && !failed) {
            this.saving = false;
            this.showSuccessToaster('Custom fields saved successfully.');
            this.refreshCustomFields();
          }
        },
        error: () => {
          failed = true;
          this.saving = false;
          this.showErrorToaster('Unable to save custom fields.');
        },
      });
    });
  }

  transformField(field: any) {
    const transformed: any = {
      label: field.label,
      type: field.type,
      name: field.name,
      isRequired: field.isRequired,
      isForCustomer: field.isForCustomer,
      orderNumber: field.orderNumber,
      options:
        field.type === 'select' || field.type === 'radio'
          ? field.options || []
          : [],
    };

    if (field.min !== undefined && field.max !== undefined) {
      transformed.validation = {
        min: field.min,
        max: field.max,
      };
    } else if (field.pattern) {
      transformed.validation = {
        pattern: field.pattern,
      };
    } else {
      transformed.validation = null;
    }

    return transformed;
  }

  refreshCustomFields() {
    this.store.dispatch(loadCustomFields());
    this.getCustomFields();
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
}
