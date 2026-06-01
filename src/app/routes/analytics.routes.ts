import { Routes } from '@angular/router';
import { FullLayoutComponent } from '../full-layout/full-layout.component';
import { authGuard } from '../core/guard/auth.guard';
import { ProfileAnalyticsComponent } from '../components/profile-analytics/profile-analytics.component';

export const ANALYTICS_ROUTES: Routes = [
  {
    path: '',
    component: FullLayoutComponent,
    canActivateChild: [authGuard],
    children: [
      {
        path: '',
        component: ProfileAnalyticsComponent,
        title: 'Profile Analytics',
        data: {
          module: 'dashboard',
          action: 'manage',
          header: {
            type: 'LISTING',
            title: 'Profile Analytics',
            welcome: 'Business Profile Intelligence',
            showSearch: false,
          },
        },
      },
    ],
  },
];
