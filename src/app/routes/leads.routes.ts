import { Routes } from '@angular/router';
import { FullLayoutComponent } from '../full-layout/full-layout.component';
import { authGuard } from '../core/guard/auth.guard';
import { planupgradeGuard } from '../core/guard/upgrade/planupgrade.guard';
import { permissionGuard } from '../core/guard/permission.guard';
import { LeadComponent } from '../components/lead/lead.component';
import { AddleadsComponent } from '../components/lead/components/addleads/addleads.component';
import { LeadDetailComponent } from '../components/lead/components/lead-detail/lead-detail.component';

export const LEADS_ROUTES: Routes = [
  {
    path: '',
    component: FullLayoutComponent,
    canActivateChild: [authGuard],
    children: [
      {
        path: '',
        component: LeadComponent,
        canActivate: [permissionGuard],
        title: 'Lead Listing',
        data: {
          module: 'leads',
          action: 'manage',
          header: {
            type: 'LISTING',
            title: 'Lead Dashboard',
            showSearch: true,
            buttonLabel: 'Add Leads',
            buttonAction: '/leads/add',
          },
        },
      },
      {
        path: 'add',
        component: AddleadsComponent,
        canActivate: [planupgradeGuard, permissionGuard],
        title: 'Add Lead',
        data: {
          module: 'leads',
          action: 'add',
          header: {
            type: 'BREADCRUMB',
            breadcrumbs: [
              { label: 'Leads', link: '/leads' },
              { label: 'Add Leads' },
            ],
          },
        },
      },
      {
        path: 'edit',
        component: AddleadsComponent,
        canActivate: [permissionGuard],
        title: 'Edit Lead',
        data: {
          module: 'leads',
          action: 'add',
          header: {
            type: 'BREADCRUMB',
            breadcrumbs: [
              { label: 'Leads', link: '/leads' },
              { label: 'Edit Leads' },
            ],
          },
        },
      },
      {
        path: ':id',
        component: LeadDetailComponent,
        canActivate: [permissionGuard],
        title: 'Lead Detail',
        data: {
          module: 'leads',
          action: 'manage',
          header: {
            type: 'BREADCRUMB',
            breadcrumbs: [
              { label: 'Leads', link: '/leads' },
              { label: 'AI Smart CRM' },
            ],
          },
        },
      },
    ],
  },
];
