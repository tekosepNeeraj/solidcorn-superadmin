import { Routes } from '@angular/router';
import { SignInComponent } from '../sign-in/sign-in.component';
import { SignUpComponent } from '../sign-up/sign-up.component';
import { ForgotPasswordComponent } from '../forgot-password/forgot-password.component';
import { VerifyResetComponent } from '../verify-reset/verify-reset.component';
import { ResetPasswordComponent } from '../reset-password/reset-password.component';
import { SuccessComponent } from '../success/success.component';


export const AUTH_ROUTES: Routes = [
  { path: 'sign-in', component: SignInComponent, title: 'Sign In' },
 
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'verify-otp', component: VerifyResetComponent },
  { path: 'reset-password', component: ResetPasswordComponent },
  {
    path: 'changed-password-successfully',
    component: SuccessComponent,
  },
];
