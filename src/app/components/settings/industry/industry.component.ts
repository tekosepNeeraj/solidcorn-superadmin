import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormArray,
  Validators,
  ReactiveFormsModule,
  FormsModule,
  AbstractControl,
  FormControl,
} from '@angular/forms';
import { MessageService } from 'primeng/api';
import { Router } from '@angular/router';
import {
  DragDropModule,
  CdkDragDrop,
  moveItemInArray,
  transferArrayItem,
} from '@angular/cdk/drag-drop';
import { AutoslugDirective } from '../../../shared/directive/slug/autoslug.directive';
import { environment } from '../../../../environments/environment';
import { HttpService } from '../../../core/services/http/http.service';
import { StateService } from '../../../core/services/state/state.service';
import { ConfirmService } from '../../../shared/services/alert/confirmation.service';

@Component({
  selector: 'app-industry-form',
  standalone: true,
  templateUrl: './industry.component.html',
  styleUrls: ['./industry.component.css'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    AutoslugDirective,
    DragDropModule,
  ],
})
export class IndustryComponent {
  industryForm!: FormGroup;

  fieldTypes: string[] = [
    'text',
    'phone',
    'number',
    'radio',
    'select',
    'date',
    'email',
  ];
  readonly apiUrl: string = environment.apiUrl;
  induId: number = 0;
  induData: any[] = [];
  btnName: string = 'Save';
  updateFdata: any;
  addFdata: any;
  flabel: string = 'length';
  inVisible: boolean = true;
  transformdata: any[] = [];

  constructor(
    private fb: FormBuilder,
    private _httpService: HttpService,
    private _messageService: MessageService,
    private _router: Router,
    private _alertService: ConfirmService,
  ) {
    this.industryForm = this.fb.group({
      name: ['', Validators.required],
      statuses: [[]],
      defaultFields: this.fb.array([]),
    });
  }

  ngOnInit() {
    const nav = this._router.getCurrentNavigation();
    this.induId =
      nav?.extras.state?.['induId'] ?? history.state['induId'] ?? null;
    this.induData =
      nav?.extras.state?.['induData'] ?? history.state['induData'] ?? null;
    if (this.induData) {
      this.btnName = 'Update';
      this.getFieldById(this.induId);
    }
  }
  get defaultFields() {
    return this.industryForm.get('defaultFields') as FormArray;
  }

  addCustomField() {
    const group = this.fb.group({
      label: ['', Validators.required],
      type: ['text', Validators.required],
      name: [''],
      min: [3],
      max: [20],
      isRequired: [true],
      isForCustomer: [true],
      orderNumber: [this.defaultFields.length + 1],
      options: this.fb.array([]),
    });

    group.get('type')?.valueChanges.subscribe((value) => {
      if (value === 'number') {
        group.patchValue({
          min: 10000,
          max: 60000,
        });
      }
    });

    this.defaultFields.push(group);
  }

  toggleRequired(index: number, status: boolean, iden: number) {
    if (iden === 1) {
      const fieldGroup = this.defaultFields.at(index) as FormGroup;
      fieldGroup.get('isRequired')?.setValue(status);
    }
    if (iden === 2) {
      const fieldGroup = this.defaultFields.at(index) as FormGroup;
      fieldGroup.get('isForCustomer')?.setValue(status);
    }
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.code === 'Space') {
      event.preventDefault();

      const input = event.target as HTMLInputElement;
      input.value += ',';
    }
  }

  removeFields(i: number) {
    this.defaultFields.removeAt(i);
  }

  getDropdownOptions(field: AbstractControl) {
    return (field as FormGroup).get('options') as FormArray;
  }

  addDropdownOption(field: AbstractControl) {
    const options = this.getDropdownOptions(field);
    const newOption = this.fb.group({
      label: [''],
      value: [''],
    });
    options.push(newOption);
    options.markAsDirty();
  }

  removeDropdownOption(field: AbstractControl, idx: number) {
    this.getDropdownOptions(field).removeAt(idx);
    // const defaultFieldId = this.induData[idx]?.defaultFields?.[fieldIndex]?.id;
  }

  onChange(event: any, index: number) {
    const group = this.defaultFields.at(index) as FormGroup;
    const value = event.target.value;

    switch (value) {
      case 'number':
        this.setMinMax(group, 10000, 60000);
        break;

      case 'text':
        this.setMinMax(group, 3, 20);
        break;

      case 'phone':
        this.removeMinMax(group);
        break;

      case 'radio':
      case 'select':
      case 'date':
      case 'email':
        this.removeMinMax(group);
        break;
    }
  }

  removeMinMax(group: FormGroup) {
    if (group.get('min')) {
      group.removeControl('min');
    }

    if (group.get('max')) {
      group.removeControl('max');
    }
  }

  setMinMax(group: FormGroup, minVal: number, maxVal: number) {
    if (group.get('min')) {
      group.patchValue({ min: minVal });
    } else {
      group.addControl('min', this.fb.control(minVal));
    }

    if (group.get('max')) {
      group.patchValue({ max: maxVal });
    } else {
      group.addControl('max', this.fb.control(maxVal));
    }
  }
  private getDefaultMin(type: string): number {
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

  private getDefaultMax(type: string): number {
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

  patchIndustryForm(data: any) {
    this.industryForm.patchValue({
      name: data.name,
      statuses: data.statuses,
    });

    this.defaultFields.clear();
    data.defaultFields.forEach((field: any) => {
      const fieldGroup = this.fb.group({
        id: [field.id],
        label: [field.label, Validators.required],
        type: [{ value: field.type, disabled: true }],
        name: [field.name || ''],
        orderNumber: [this.defaultFields.length + 1],
        isRequired: [field.isRequired],
        isForCustomer: [field.isForCustomer],
        options: this.fb.array([]),
      }) as FormGroup;

      fieldGroup.get('type')?.disable();

      if (
        field.validation &&
        (field.type === 'text' ||
          field.type === 'phone' ||
          field.type === 'number')
      ) {
        fieldGroup.addControl(
          'min',
          this.fb.control(
            field.validation?.min ?? this.getDefaultMin(field.type),
          ),
        );

        fieldGroup.addControl(
          'max',
          this.fb.control(
            field.validation?.max ?? this.getDefaultMax(field.type),
          ),
        );
      }

      if (field.validation && field.type === 'email') {
        fieldGroup.addControl(
          'pattern',
          this.fb.control(
            field.validation?.pattern ??
              '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$',
          ),
        );
      }

      if (field.type === 'select' && field.options?.length) {
        const optionsArray = fieldGroup.get('options') as FormArray;

        field.options.forEach((opt: any) => {
          optionsArray.push(
            this.fb.group({
              label: [opt.label],
              value: [opt.value],
            }),
          );
        });
      }
      this.defaultFields.push(fieldGroup);
    });
  }

  deleteField(fieldId: number, industryId: number) {
    this._httpService
      .delete(`${this.apiUrl}admin/industries/default-fields/`, fieldId)
      .subscribe((res: any) => {
        if (res) {
          const index = this.defaultFields.controls.findIndex(
            (f) => f.value.id === fieldId,
          );
          if (index > -1) {
            this.defaultFields.removeAt(index);
          }
          this.showSuccessToaster(res.message);
          this.getFieldById(industryId);
        }
      });
  }

  getFieldById(industryId: number) {
    this._httpService
      .get(`${this.apiUrl}admin/industries/${industryId}`)
      .subscribe((res: any) => {
        if (res) {
          this.induData = res.data;
          this.patchIndustryForm(res.data);
        }
      });
  }
  onCheckboxChange(index: number) {
    const fieldGroup = this.defaultFields.at(index) as FormGroup;
    const isChecked = fieldGroup.get('required')?.value;
  }

  dropField(event: CdkDragDrop<any[]>) {
    const formArray = this.defaultFields;

    // Step 1: reorder controls
    moveItemInArray(
      formArray.controls,
      event.previousIndex,
      event.currentIndex,
    );

    // Step 2: update orderNumber
    formArray.controls.forEach((control: any, index: number) => {
      control.get('orderNumber')?.setValue(index + 1);
    });

    formArray.updateValueAndValidity();
  }

  onSubmit() {
    if (this.induId != null) {
      this._httpService
        .patch(`${this.apiUrl}admin/industries/`, this.induId, {
          name: this.industryForm.value.name,
          statuses: this.industryForm.value.statuses,
        })
        .subscribe((res: any) => {
          if (res) {
            const recWithId = this.industryForm.value.defaultFields.filter(
              (dt: any) => dt.id != '' && dt.id != undefined && dt.id != null,
            );
            const recWithoutId = this.industryForm.value.defaultFields.filter(
              (dt: any) => dt.id === '' || dt.id === undefined || dt.id == null,
            );
            if (recWithoutId.length > 0) {
              recWithoutId.forEach((data: any) => {
                const transformedData = this.transformField(data);
                this.defaultFieldAction(transformedData, this.induId);
              });
            }
            if (recWithId?.length > 0) {
              recWithId.forEach((rec: any) => {
                const { id, ...rest } = rec;
                const transformedData = this.transformField(rest);
                this.updateDefaultFields(transformedData, rec.id);
              });
              this._router.navigate(['/setting/industries']);
              this.showSuccessToaster('fields updated successfully');
            }
          }
        });
    } else {
      this.dataTransform();
    }
  }

  defaultFieldAction(data: any, indID: number) {
    if (data) {
      this._httpService
        .post(`${this.apiUrl}admin/industries/${indID}/default-fields`, data)
        .subscribe((res: any) => {
          if (res) {
            this._router.navigate(['setting/industries']);
          }
        });
    }
  }

  dataTransform() {
    const formValue = this.industryForm.value;
    const transformedFields = formValue.defaultFields.map((field: any) => {
      const transformed: any = {
        label: field.label,
        type: field.type,
        name: field.name,
        isRequired: field.isRequired,
        isForCustomer: field.isForCustomer,
        orderNumber: field.orderNumber,
        options: field.options || [],
      };

      if (field.min !== undefined && field.max !== undefined) {
        if (
          field.type === 'text' ||
          field.type === 'phone' ||
          field.type === 'number'
        ) {
          transformed.validation = {
            min: field.min,
            max: field.max,
          };
        }
      }
      return transformed;
    });
    const finalPayload = {
      name: formValue.name,
      statuses: formValue.statuses,
      defaultFields: transformedFields,
    };
    this.saveIndustry(finalPayload);
  }

  saveIndustry(data: any) {
    this._httpService
      .post(`${this.apiUrl}admin/industries`, data)
      .subscribe((res: any) => {
        if (res) {
          this.showSuccessToaster(res.message);
          this._router.navigate(['setting/industries']);
        } else {
          this.hideErrorToaster(res.message);
        }
      });
  }
  updateDefaultFields(data: any, fieldId: number) {
    this._httpService
      .patchSec(`${this.apiUrl}admin/industries/default-fields/`, fieldId, data)
      .subscribe((res: any) => {
        if (res) {
        }
      });
  }

  private transformField(field: any) {
    const transformed: any = {
      label: field.label,
      type: field.type,
      name: field.name,
      isRequired: field.isRequired,
      isForCustomer: field.isForCustomer,
      orderNumber: field.orderNumber,
      options: field.options || [],
    };
    if (field.min !== undefined && field.max !== undefined) {
      transformed.validation = {
        min: field.min,
        max: field.max,
      };
    } else {
      transformed.validation = null;
    }
    return transformed;
  }

  onCancel() {
    this._router.navigate(['/setting/industries']);
  }

  removeCustomField(event: any, i: number, fieldId: number, fullData: any) {
    this._alertService.delete(
      event,
      {
        data: fieldId,
        header: 'Delete Industry field',
        message: `Are you sure you want to delete this <b>${fullData.label}</b> Industry field ?`,
        acceptLabel: 'Delete',
      },
      () => {
        if (fieldId && fieldId != undefined) {
          this.deleteField(fieldId, this.induId);
          this.defaultFields.controls.forEach((control: any, i: number) => {
            control.get('orderNumber')?.setValue(i + 1);
          });
        } else {
          this.removeFields(i);
          this.defaultFields.controls.forEach((control: any, i: number) => {
            control.get('orderNumber')?.setValue(i + 1);
          });
        }
      },
    );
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
