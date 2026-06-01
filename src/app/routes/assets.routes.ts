import { Routes } from '@angular/router';
import { FullLayoutComponent } from '../full-layout/full-layout.component';
import { authGuard } from '../core/guard/auth.guard';
import { planupgradeGuard } from '../core/guard/upgrade/planupgrade.guard';
import { permissionGuard } from '../core/guard/permission.guard';
import { AssetsComponent } from '../components/asset/assets.component';
import { AddassetComponent } from '../components/asset/components/addasset/addasset.component';

export const ASSETS_ROUTES: Routes = [
  {
    path: '',
    component: FullLayoutComponent,
    canActivateChild: [authGuard, permissionGuard],
    children: [
      {
        path: '',
        component: AssetsComponent,
        title: 'Assets List',
        data: {
          module: 'assets',
          action: 'manage',
          header: {
            type: 'LISTING',
            title: 'Assets Dashboard',
            showSearch: true,
            buttonLabel: 'Add Assets',
            buttonAction: 'add',
          },
        },
      },
      {
        path: 'add',
        component: AddassetComponent,
        canActivate: [planupgradeGuard, permissionGuard],
        title: ' Add Assets',
        data: {
          module: 'assets',
          action: 'add',
          header: {
            type: 'BREADCRUMB',
            breadcrumbs: [
              { label: 'Assets', link: '/assets' },
              { label: 'Add Assets' },
            ],
          },
        },
      },
      {
        path: 'edit',
        component: AddassetComponent,
        canActivate: [permissionGuard],
        title: ' Edit Assets',
        data: {
          module: 'assets',
          action: 'add',
          header: {
            type: 'BREADCRUMB',
            breadcrumbs: [
              { label: 'Assets', link: '/assets' },
              { label: 'Edit Assets' },
            ],
          },
        },
      },
    ],
  },
];
