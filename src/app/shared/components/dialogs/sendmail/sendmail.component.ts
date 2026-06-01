import { Component, EventEmitter, Output } from '@angular/core';
import { ButtonComponent } from '../../button/button.component';
import { FormErrorsComponent } from '../../form-errors/form-errors.component';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { EditorModule } from 'primeng/editor';


@Component({
  selector: 'app-sendmail',
  standalone: true,
  imports: [
    ButtonComponent,
    FormErrorsComponent,
    ReactiveFormsModule,
    CommonModule,
    ProgressSpinnerModule,
    EditorModule,
  ],
  templateUrl: './sendmail.component.html',
  styleUrl: './sendmail.component.css',
})
export class SendmailComponent {
  mailForm!: FormGroup;
  btnLabel: string = 'Send';
  formStatus: boolean = true;
  btnAction: string = 'send';
  submitted: boolean = false;
  leadStatus: any = [];
  loading: boolean = false;


  constructor(
    private _fb: FormBuilder,
    public ref: DynamicDialogRef,
  ) {}

  ngOnInit(): void {
    this.initiateForms();

    this.mailForm.statusChanges.subscribe((fdata: any) => {
      if (fdata === 'VALID') {
        this.formStatus = false;
      } else {
        this.formStatus = true;
      }
    });
  }

  get f() {
    return this.mailForm.controls;
  }

  initiateForms() {
    this.mailForm = this._fb.group({
      mailSubject: ['', Validators.required],
      mailCc: ['', Validators.required],
      mailBody: ['', Validators.required],
    });
  }

  handleActionSendMail(action: string, event: Event) {
    console.log('handleAction triggered', action);
    switch (action) {
      case 'send':
        this.loading = true;
        this.sendMail();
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

  sendMail() {
    console.log('comming for submit records ::');

    this.submitted = true;
    if (this.mailForm.invalid) {
      this.mailForm.markAllAsTouched();
      return;
    }
    this.ref.close({
      status: 'success',
      type: 2,
      data: this.mailForm.value,
    });
  }

  closeDialog(data: any) {
    this.ref.close({
      status: 'success',
      data: data,
    });
  }
}
