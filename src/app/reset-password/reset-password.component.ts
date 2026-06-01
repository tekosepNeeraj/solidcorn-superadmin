import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Message, MessageService } from 'primeng/api';
import { Router, RouterLink } from '@angular/router';
import { environment } from '../../environments/environment';
import { HttpService } from '../core/services/http/http.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.css',
})
export class ResetPasswordComponent {
  loading: boolean = false;
  apiUrl: string = environment.apiUrl;
  showPassword = false;
  showConfirm = false;
  email: string = '';
  passwordMismatch = false;

  constructor(
    private _httpService: HttpService,
    private _messageservice: MessageService,
    private _router: Router
  ) {}
  ngOnInit() {
    const navEmail = this._router.getCurrentNavigation();
    this.email =
      navEmail?.extras.state?.['email'] ?? history.state['email'] ?? null;
    if (this.email != null && this.email != '') {
    } else {
      this._router.navigate(['/forgot-password']);
    }
  }
  resetPassword(form: NgForm) {
    this.passwordMismatch = form.value.newPassword !== form.value.confirmPassword;
    if (this.passwordMismatch) {
      form.controls['confirmPassword']?.setErrors({ mismatch: true });
      return;
    }

    this.loading = true;
    const payload = { email: this.email, newPassword: form.value.newPassword };
    this._httpService
      .post(`${this.apiUrl}admin/auth/reset-password`, payload)
      .subscribe({
        next: (res: any) => {
          this._messageservice.add({
            severity: 'success',
            summary: 'Success',
            detail: res.message,
          });
          this._router.navigate(['/changed-password-successfully'],{
            state:{email:this.email}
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
  // resetPassword(form: any) {
  //   if (form.valid) {
  //     console.log(form.value);
  //   }
  // }
}
