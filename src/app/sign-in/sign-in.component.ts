import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, NgForm, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { User } from '../core/model/UserModel';
import { AuthService } from '../core/services/auth/auth.service';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { SnackbarService } from '../shared/services/snackbar.service';
import { HttpService } from '../core/services/http/http.service';
import { environment } from '../../environments/environment';
import { map } from 'rxjs';
import { MessageService } from 'primeng/api';
import { HeaderService } from '../core/services/header/header.service';
import { Store } from '@ngrx/store';
import * as UserActions from '../core/store/users/users.actions'
import { Actions } from '@ngrx/effects';

@Component({
  selector: 'app-sign-in',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    MatSnackBarModule,
  ],
  templateUrl: './sign-in.component.html',
  styleUrl: './sign-in.component.css',
})
export class SignInComponent {
  private currentUser!: User;
  loading: boolean = false;
  private ApiUrl: string = environment.apiUrl;
  isPasswordVisible = false;
  fieldtype: string = 'password';

  constructor(
    private _router: Router,
    private _authservice: AuthService,
    private _httpservice: HttpService,
    private messageService: MessageService,
    private _headerservice: HeaderService,
    private store: Store,
  ) {}

  ngOnInit() {
    this.validate();
  }

  validate() {
    this._authservice.isLoggedIn$.subscribe((isLoggedIn: boolean) => {
      if (isLoggedIn) {
        this._router.navigate(['/dashboard']);
      }
    });
  }

  onSubmit(fdata: NgForm) {
    this.loading = true;
    this._httpservice
      .post(`${this.ApiUrl}admin/auth/login`, fdata.value)
      .subscribe({
        next: (res: any) => {
          if (res.status === 'success') {
            this._authservice.authLogin(res.data);
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: res.message,
            });
    
            setTimeout(() => {
        this.store.dispatch(UserActions.clearUsers());
              this._router.navigate(['/dashboard']);
              this.loading = false;
            }, 2000);
            localStorage.setItem('isOpenDialog', 'true');
          } else {
            this.loading = false;
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'something went wrong',
            });
          }
        },
        error: (err) => {
          this.loading = false;
        },
      });
  }
  togglePassword() {
    this.isPasswordVisible = !this.isPasswordVisible;
    this.fieldtype = this.isPasswordVisible ? 'text' : 'password';
  }
  reDirect() {
    const url = `https://solidcorn.com/register`;
    window.open(url, '_blank');
  }
}
