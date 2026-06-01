import { CommonModule } from '@angular/common';
import { Component, ElementRef, QueryList, ViewChildren } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  FormsModule,
  NgForm,
  ReactiveFormsModule,
  
} from '@angular/forms';
import { MessageService } from 'primeng/api';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { HttpService } from '../core/services/http/http.service';

@Component({
  selector: 'app-verify-reset',
  standalone: true,
  imports: [FormsModule, CommonModule,ReactiveFormsModule],
  templateUrl: './verify-reset.component.html',
  styleUrl: './verify-reset.component.css',
})
export class VerifyResetComponent {
  otpLength = 5;
  otpForm!: FormGroup;
  loading: boolean = false;
  resending = false;
  apiUrl: string = environment.apiUrl;
  email: string = '';
  @ViewChildren('otpInput') inputs!: QueryList<ElementRef>;
  constructor(
    private _httpService: HttpService,
    private _messageservice: MessageService,
    private _router: Router,
    private fb: FormBuilder
  ) {
    this.otpForm = this.fb.group({
      otp: this.fb.array(
        Array(this.otpLength)
          .fill('')
          .map(() => this.fb.control(''))
      ),
    });
  }

  ngOnInit() {
    const navEmail = this._router.getCurrentNavigation();
    this.email =
      navEmail?.extras.state?.['email'] ?? history.state['email'] ?? null;
    if (this.email != null) {
    } else {
      this._router.navigate(['/forgot-password']);
    }
  }
  get otpControls(): FormArray {
    return this.otpForm.get('otp') as FormArray;
  }

  ngAfterViewInit() {
    this.focus(0);
  }

  OnVarify(otp: number) {
    this.loading = true;
    const payload = {email: this.email,otp: otp};
    this._httpService.post(`${this.apiUrl}admin/auth/verify-otp`, payload).subscribe({
        next: (res: any) => {
          this._messageservice.add({
            severity: 'success',
            summary: 'Success',
            detail: res.message,
          });
          this._router.navigate(['/reset-password'], {
            state: { email: this.email },
          });
        },
        error: (err) => {
          this._messageservice.add({
            severity: 'error',
            summary: 'Error',
            detail: 'something went wrong',
          });
          this.loading = false;
        },
      });
  }

  onKeyDown(event: KeyboardEvent, index: number) {
    const key = event.key;
    if (/^[0-9]$/.test(key)) {
      event.preventDefault();
      this.otpControls.at(index).setValue(key);

      if (index < this.otpLength - 1) {
        this.focus(index + 1);
      }
      return;
    }
    if (key === 'Backspace') {
      event.preventDefault();
      if (this.otpControls.at(index).value) {
        this.otpControls.at(index).setValue('');
      } else if (index > 0) {
        this.focus(index - 1);
        this.otpControls.at(index - 1).setValue('');
      }
      return;
    }
    event.preventDefault();
  }
  focus(index: number) {
    const input = this.inputs.toArray()[index];
    input?.nativeElement.focus();
  }
  verify() {
    const otp = this.otpControls.value.join('');
    this.OnVarify(otp);
  }

  resendOtp() {
    if (!this.email) return;

    this.resending = true;
    this._httpService
      .post(`${this.apiUrl}admin/auth/forget-password`, { email: this.email })
      .subscribe({
        next: (res: any) => {
          this.resending = false;
          this._messageservice.add({
            severity: 'success',
            summary: 'Success',
            detail: res.message || 'OTP sent again.',
          });
        },
        error: () => {
          this.resending = false;
          this._messageservice.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Unable to resend OTP.',
          });
        },
      });
  }
}
