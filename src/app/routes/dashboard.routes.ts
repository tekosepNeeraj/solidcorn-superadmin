import { Routes } from "@angular/router";
import { FullLayoutComponent } from "../full-layout/full-layout.component";
import { authGuard } from "../core/guard/auth.guard";
import { DashboardComponent } from '../components/dashboard/dashboard.component';

export const DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    component: FullLayoutComponent,
    canActivateChild: [authGuard],
    children: [
      {
        path: '',
        component: DashboardComponent,
        title: 'Dashboard',
        data: {
          module: 'dashboard',
          action: 'manage',
          header: {
            type: 'LISTING',
            title: 'Dashboard',
            welcome: 'Welcome Back',
            showSearch: true,
            buttonLabel: 'Add New Lead',
            buttonAction: '/leads/add',
          },
        },
      },
    ],
  },
];