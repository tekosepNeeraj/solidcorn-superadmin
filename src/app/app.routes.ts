import { Routes } from '@angular/router';
import { SignInComponent } from './sign-in/sign-in.component';
import { UnauthorisedComponent } from './unauthorised/unauthorised.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { VerifyResetComponent } from './verify-reset/verify-reset.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { SuccessComponent } from './success/success.component';

export const routes: Routes = [
  { path: '', redirectTo: 'sign-in', pathMatch: 'full' },
  { path: 'sign-in', component: SignInComponent, title: 'Sign In' },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'verify-otp', component: VerifyResetComponent },
  { path: 'reset-password', component: ResetPasswordComponent },
  { path: 'changed-password-successfully', component: SuccessComponent },
  {
    path: 'unauthorized',
    component: UnauthorisedComponent,
    title: 'UnAuthorised User',
  },
  {
    path: 'dashboard',
    loadChildren: () =>
      import('./routes/dashboard.routes').then((m) => m.DASHBOARD_ROUTES),
  },
  {
    path: 'analytics',
    loadChildren: () =>
      import('./routes/analytics.routes').then((m) => m.ANALYTICS_ROUTES),
  },
  {
    path: 'leads',
    loadChildren: () =>
      import('./routes/leads.routes').then((m) => m.LEADS_ROUTES),
  },

  {
    path: 'assets',
    loadChildren: () =>
      import('./routes/assets.routes').then((m) => m.ASSETS_ROUTES),
  },
  {
    path: 'setting',
    loadChildren: () =>
      import('./routes/settings.routes').then((m) => m.SETTINGS_ROUTES),
  },
  {
    path: 'dialer',
    loadChildren: () =>
      import('./routes/dialer.routes').then((m) => m.DIALER_ROUTES),
  },
  {
    path: 'users',
    loadChildren: () =>
      import('./routes/users.routes').then((m) => m.USERS_ROUTES),
  },
  {
    path: 'reviews',
    loadChildren: () =>
      import('./routes/reviews.routes').then((m) => m.REVIEW_ROUTES),
  },
  {
    path: 'account',
    loadChildren: () =>
      import('./routes/account.routes').then((m) => m.ACCOUNT_ROUTES),
  },
  {
    path: 'ai-post-generator',
    loadChildren: () =>
      import('./routes/ai-post.routes').then((m) => m.AI_POST_ROUTES),
  },

  { path: '**', redirectTo: 'sign-in' },
];
