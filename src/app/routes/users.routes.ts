import { Routes } from '@angular/router';
import { FullLayoutComponent } from '../full-layout/full-layout.component';
import { UserComponent } from '../components/user/user.component';
import { authGuard } from '../core/guard/auth.guard';
import { planupgradeGuard } from '../core/guard/upgrade/planupgrade.guard';
import { permissionGuard } from '../core/guard/permission.guard';
import { AddusersComponent } from '../components/user/components/addusers/addusers.component';

export const USERS_ROUTES: Routes = [
  {
    path: '',
    component: FullLayoutComponent,
    canActivateChild: [authGuard, permissionGuard],
    children: [
      {
        path: '',
        component: UserComponent,
        title: 'Users',
        data: {
          module: 'users',
          action: 'view',
          header: {
            type: 'LISTING',
            title: 'Users Dashboard',
            showSearch: true,
            buttonLabel: 'Add Users',
            buttonAction: 'add-users',
          },
        },
      },
      {
        path: 'add-users',
        component: AddusersComponent,
        canActivate: [planupgradeGuard],
        title: ' Add users',
        data: {
          module: 'users',
          action: 'add',
          header: {
            type: 'BREADCRUMB',
            breadcrumbs: [
              { label: 'Users', link: '/users' },
              { label: 'Add Users' },
            ],
          },
        },
      },
      {
        path: 'edit-users',
        component: AddusersComponent,
        title: ' Edit users',
        data: {
          module: 'users',
          action: 'add',
          header: {
            type: 'BREADCRUMB',
            breadcrumbs: [
              { label: 'Users', link: '/users' },
              { label: 'Edit Users' },
            ],
          },
        },
      },
    ],
  },
];
