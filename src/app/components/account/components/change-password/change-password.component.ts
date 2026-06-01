import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { CommonModule, Location } from '@angular/common';
import { MessageService } from 'primeng/api';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { BodyComponent } from '../../../../shared/components/layouts/body/body.component';
import { environment } from '../../../../../environments/environment';
import { HttpService } from '../../../../core/services/http/http.service';
import { passwordMatchValidator } from '../../../../core/validation/passwordmatchvalidator';


@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CommonModule,
    ProgressSpinnerModule,
    ButtonComponent,
    BodyComponent
  ],
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.css',
})
export class ChangePasswordComponent {
  changePasswordForm!: FormGroup;
  submitted = false;
  roleList: any[] = [];
  formStatus: boolean = true;
  companyId: number = 0;
  private apiUrl: string = environment.apiUrl;
  loading: boolean = false;
  userId: number = 0;
  userData: any;
  btnLabel: string = 'Change Password';
  btnAction: string = 'changePassword';
  isMatchNewPassOldPass: string = '';

  constructor(
    private _httpService: HttpService,
    private fb: FormBuilder,
    private _location: Location,
    private messageService: MessageService
  ) {}
  get f() {
    return this.changePasswordForm.controls;
  }
  ngOnInit() {
    this.setInitialForm();

    this.changePasswordForm.statusChanges.subscribe((formdata) => {
      if (formdata === 'VALID') {
        this.formStatus = false;
      } else {
        this.formStatus = true;
      }
    });
  }
  setInitialForm() {
    this.btnLabel = 'Change Password';
    this.btnAction = 'changePassword';
    this.changePasswordForm = this.fb.group(
      {
        oldpassword: ['', [Validators.required]],
        newpassword: ['', [Validators.required]],
        confirmpassword: ['', [Validators.required]],
      },
      { validators: passwordMatchValidator }
    );
  }

  handleAction(action: string, event: Event) {
    switch (action) {
      case 'changePassword':
        this.onChangePassword();
        break;
      case 'cancel':
        this.goBack();
        break;

      default:
        console.warn('Unknown action');
    }
  }
  onChangePassword() {
    if (this.changePasswordForm.invalid) {
      return;
    }
    this.loading = true;
    const payLoad = {
      oldPassword: this.changePasswordForm.value.oldpassword,
      newPassword: this.changePasswordForm.value.newpassword,
    };
    this._httpService
      .post(`${this.apiUrl}admin/auth/change-password`, payLoad)
      .subscribe({
        next: (res: any) => {
          if (res.status != 'error') {
            this.loading = false;
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: res.message,
            });
            this.setInitialForm();
          } else {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: res.message,
            });
          }
        },
        error: () => {
          this.loading = false;
        },
      });
    this.loading = false;
  }
  goBack() {
    this._location.back();
  }
}
