import { Routes } from '@angular/router';
import { FullLayoutComponent } from '../full-layout/full-layout.component';
import { authGuard } from '../core/guard/auth.guard';

import { PaymentComponent } from '../components/account/components/payment/payment.component';
import { ChangePasswordComponent } from '../components/account/components/change-password/change-password.component';
import { AccountComponent } from '../components/account/account.component';
import { ReferralsComponent } from '../components/account/components/referrals/referrals.component';



export const ACCOUNT_ROUTES: Routes = [
  {
    path: '',
    component: FullLayoutComponent,
    canActivateChild: [authGuard],
    children: [
      {
        path: 'profile',
        component: AccountComponent,
        title: 'My Profile',
        data: {
          header: {
            type: 'BREADCRUMB',
            breadcrumbs: [
              { label: 'Account', link: '/' },
              { label: 'Profile Setting' },
            ],
          },
        },
      },
      {
        path: 'payments',
        component: PaymentComponent,
        title: 'payments',
      },
      {
        path: 'referrals',
        component: ReferralsComponent,
        title: 'Referrals',
        data: {
          header: {
            type: 'BREADCRUMB',
            breadcrumbs: [
              { label: 'Account', link: '/account' },
              { label: 'Referrals' },
            ],
          },
        },
      },
      {
        path: 'change-password',
        component: ChangePasswordComponent,
        title: 'Change Password',
        data: {
          header: {
            type: 'BREADCRUMB',
            breadcrumbs: [
              { label: 'Account', link: '/my-account' },
              { label: 'Change Password' },
            ],
          },
        },
      },
    ],
  },
];
