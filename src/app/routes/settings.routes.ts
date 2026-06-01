import { Routes } from '@angular/router';
import { FullLayoutComponent } from '../full-layout/full-layout.component';
import { authGuard } from '../core/guard/auth.guard';
import { permissionGuard } from '../core/guard/permission.guard';
import { planupgradeGuard } from '../core/guard/upgrade/planupgrade.guard';
import { PageComponent } from '../components/settings/page/page.component';
import { RolepermissionComponent } from '../components/settings/rolepermission/rolepermission.component';
import { AddrolespermissionsComponent } from '../components/settings/addrolespermissions/addrolespermissions.component';
import { ListindustryComponent } from '../components/settings/listindustry/listindustry.component';
import { IndustryComponent } from '../components/settings/industry/industry.component';
import { CustomfieldComponent } from '../settings/customfield/customfield.component';

export const SETTINGS_ROUTES: Routes = [
  {
    path: '',
    component: FullLayoutComponent,
    canActivateChild: [authGuard, permissionGuard],
    children: [
      {
        path: '',
        redirectTo: 'role-permissions',
        pathMatch: 'full',
      },
      {
        path: 'role-permissions',
        component: RolepermissionComponent,
        canActivate: [planupgradeGuard],
        title: 'Role & Permissions',
        data: {
          module: 'setting',
          action: 'view',
          header: {
            type: 'LISTING',
            title: 'Setting Dashboard',
            showSearch: true,
            buttonLabel: 'Add Roles & Permission',
            buttonAction: 'add-roles-permissions',
          },
        },
      },
      {
        path: 'add-roles-permissions',
        component: AddrolespermissionsComponent,
        canActivate: [planupgradeGuard],
        title: ' Add Roles and Permissions',
        data: {
          module: 'setting',
          action: 'add',
          header: {
            type: 'BREADCRUMB',
            breadcrumbs: [
              { label: 'Settings', link: '/setting' },
              { label: 'Add Role & Permissions' },
            ],
          },
        },
      },
      {
        path: 'update-roles-permissions',
        component: AddrolespermissionsComponent,
        canActivate: [planupgradeGuard],
        title: ' Edit Roles and Permissions',
        data: {
          module: 'setting',
          action: 'manage',
          header: {
            type: 'BREADCRUMB',
            breadcrumbs: [
              { label: 'Settings', link: '/setting' },
              { label: 'Edit Role & Permissions' },
            ],
          },
        },
      },
      {
        path: 'industries',
        canActivate: [planupgradeGuard],
        data: {
          module: 'setting',
          action: 'manage',
        },
        children: [
          {
            path: '',
            component: ListindustryComponent,
            title: 'Industries',
            data: {
              header: {
                type: 'LISTING',
                title: 'Industry Dashboard',
                showSearch: true,
                buttonLabel: 'Add Industries',
                buttonAction: 'add-industry',
              },
            },
          },
          {
            path: 'page',
            component: PageComponent,
            title: 'Industry Page',
            data: {
              header: {
                type: 'BREADCRUMB',
                breadcrumbs: [
                  { label: 'Setting', link: '/setting/industries' },
                  { label: 'Industries', link: '/setting/industries' },
                  { label: 'Industry Page' },
                ],
              },
            },
          },
        ],
      },
      {
        path: 'add-industry',
        component: IndustryComponent,
        canActivate: [planupgradeGuard],
        title: ' Add Industry',
        data: {
          header: {
            type: 'BREADCRUMB',
            breadcrumbs: [
              { label: 'Settings', link: '/setting/industries' },
              { label: 'Add Industries' },
            ],
          },
        },
      },
      {
        path: 'edit-industry',
        component: IndustryComponent,
        canActivate: [planupgradeGuard],
        title: ' Edit Industry',
        data: {
          header: {
            type: 'BREADCRUMB',
            breadcrumbs: [
              { label: 'Settings', link: '/setting/industries' },
              { label: 'Edit Industries' },
            ],
          },
        },
      },
      {
        path: 'page',
        component: PageComponent,
        title: 'Industry Page',
        data: {
          header: {
            type: 'BREADCRUMB',
            breadcrumbs: [
              { label: 'Industries', link: '/setting/industries' },
              { label: 'Industry Page' },
            ],
          },
        },
      },
      {
        path: 'customfield',
        component: CustomfieldComponent,
        title: 'Custom fields',
        data: {
          module: 'setting',
          action: 'manage',
          header: {
            type: 'BREADCRUMB',
            breadcrumbs: [
              { label: 'Setting', link: '/setting' },
              { label: 'Custom Fields' },
            ],
          },
        },
      },
    ],
  },
];
