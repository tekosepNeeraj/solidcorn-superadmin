import { Routes } from "@angular/router";

import { FullLayoutComponent } from "../full-layout/full-layout.component";
import { authGuard } from "../core/guard/auth.guard";
import { AiPostComponent } from "../components/ai-post/ai-post.component";


export const AI_POST_ROUTES: Routes = [
  {
    path: '',
    component: FullLayoutComponent,
    canActivateChild: [authGuard],
    children: [
      {
        path: '',
        component: AiPostComponent,
        title: 'AI Post List',
        data: {
          module: 'ai-post',
          action: 'manage',
          header: {
            type: 'LISTING',
            title: 'AI Post Generator',
            showSearch: true,
            buttonLabel: 'Add Leads',
            buttonAction: '/leads/add',
          },
        },
      },
    ],
  },
];