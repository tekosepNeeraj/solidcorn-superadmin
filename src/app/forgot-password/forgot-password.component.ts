import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { CommonModule } from '@angular/common';
import { environment } from '../../environments/environment';
import { HttpService } from '../core/services/http/http.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [FormsModule, RouterLink, CommonModule],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.css',
})
export class ForgotPasswordComponent {
  loading: boolean = false;
  apiUrl: string = environment.apiUrl;
  frontUrl: string = environment.frontWebUrl;

  constructor(
    private _httpService: HttpService,
    private _router: Router,
    private _messageservice: MessageService,
  ) {}

  onSubmit(form: NgForm) {
    this.loading = true;
    this._httpService
      .post(`${this.apiUrl}admin/auth/forget-password`, form.value)
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          this._messageservice.add({
            severity: 'success',
            summary: 'Success',
            detail: res.message,
          });
          this._router.navigate(['/verify-otp'], {
            state: { email: form.value.email },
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

  reDirect() {
    const url = `${this.frontUrl}/register`;
    window.open(url, '_blank');
  }
}
