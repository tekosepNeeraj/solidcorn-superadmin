import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonComponent } from '../../button/button.component';
import { FormErrorsComponent } from '../../form-errors/form-errors.component';
import { CommonModule } from '@angular/common';
import { JsonService } from '../../../../core/services/json/json.service';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
  selector: 'app-export',
  standalone: true,
  imports: [
    ButtonComponent,
    FormErrorsComponent,
    ReactiveFormsModule,
    CommonModule,
    ProgressSpinnerModule,
  ],
  templateUrl: './export.component.html',
  styleUrl: './export.component.css',
})
export class ExportComponent implements OnInit {
  exportLeadForms!: FormGroup;
  btnLabel: string = 'Export Now';
  formStatus: boolean = true;
  btnAction: string = 'save';
  submitted: boolean = false;
  leadStatus: any = [];
  loading: boolean = false;
  today: string = new Date().toISOString().split('T')[0];
  maxToDate!: string;

  constructor(
    private _fb: FormBuilder,
    private _jsonService: JsonService,
    public ref: DynamicDialogRef,
  ) {}

  ngOnInit(): void {
    this.initiateForms();
    this.getLeadStatus();
    this.setDefaultDates();

    this.exportLeadForms.statusChanges.subscribe((fdata) => {
      if (fdata === 'VALID') {
        this.formStatus = false;
      } else {
        this.formStatus = true;
      }
    });

this.exportLeadForms.get('from')?.valueChanges.subscribe((value) => {

  if (!value) return;

  const fromDate = new Date(value);

  // from + 30 days
  const plus30 = new Date(fromDate);
  plus30.setDate(fromDate.getDate() + 30);

  const todayDate = new Date();

  // final maxToDate = min( today , from + 30 )
  const finalMax = plus30 > todayDate ? todayDate : plus30;

  this.maxToDate = finalMax.toISOString().split('T')[0];

  const toControl = this.exportLeadForms.get('to');

  // agar current to date limit cross kare to reset
  if (toControl?.value > this.maxToDate) {
     const toControl = this.exportLeadForms.get('to')!;
  }

});

  }

  get f() {
    return this.exportLeadForms.controls;
  }


  initiateForms() {
  const todayDate = new Date();
  const minus30 = new Date();

  minus30.setDate(todayDate.getDate() - 30);

  const fromDate = minus30.toISOString().split('T')[0];
  const toDate = todayDate.toISOString().split('T')[0];

  this.exportLeadForms = this._fb.group(
    {
      fileType: ['pdf', Validators.required],
      from: [fromDate, Validators.required],
      to: [toDate, Validators.required],
      leadType: [1, Validators.required],
    },
    { validators: this.dateRangeValidator }
  );

  this.maxToDate = toDate; // default max
}


  setDefaultDates() {
    const current = new Date();
    // From Date = Today
    this.today = current.toISOString().split('T')[0];
    // To Date = Today + 30 Days
    const maxDate = new Date();
    maxDate.setDate(current.getDate() - 30);
    this.maxToDate = maxDate.toISOString().split('T')[0];
  }

 dateRangeValidator(group: FormGroup) {
  const from = group.get('from')?.value;
  const to = group.get('to')?.value;

  if (!from || !to) return null;

  if (to < from) {
    return { invalidDateRange: true };
  }

  return null;
}


  handleAction(action: string, event: Event) {
    switch (action) {
      case 'save':
        this.loading = true;
        this.exportLeads();
        break;
      case 'back':
        // this.redirectToProductList();
        break;
      case 'edit':
        // this.submitProduct();
        break;
      case 'cancel':
        this.closeDialog([]);
        break;
      default:
        console.warn('Unknown action');
    }
  }

    getLeadStatus() {
    this._jsonService.getLeadStatus().subscribe((res: any) => {
      this.leadStatus = res;
    });
  }

  exportLeads() {    
    this.submitted = true;
    if (this.exportLeadForms.invalid) {
      this.exportLeadForms.markAllAsTouched();
      return;
    }
    this.ref.close({
      status:'success',
      type:1,
      data:this.exportLeadForms.value
    });
  }

  closeDialog(data:any) {
    this.ref.close({
      status: 'success',
      type:1,
      data:data
    });
  }
}
