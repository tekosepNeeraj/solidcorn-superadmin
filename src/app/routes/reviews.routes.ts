import { Routes } from "@angular/router";

import { FullLayoutComponent } from "../full-layout/full-layout.component";
import { authGuard } from "../core/guard/auth.guard";
import { ReviewsComponent } from '../components/reviews/reviews.component';


export const REVIEW_ROUTES: Routes = [
  {
    path: '',
    component: FullLayoutComponent,
    canActivateChild: [authGuard],
    children: [
      {
        path: '',
        component: ReviewsComponent,
        title: 'Review List',
        data: {
          module: 'reviews',
          action: 'manage',
          header: {
            type: 'LISTING',
            title: 'Review Dashboard',
            showSearch: true,
            buttonLabel: 'Add Leads',
            buttonAction: '/leads/add',
          },
        },
      },
    ],
  },
];