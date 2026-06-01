import { Routes } from '@angular/router';
import { UnauthorisedComponent } from '../unauthorised/unauthorised.component';

export const SHARED_ROUTES: Routes = [
  {
    path: 'unauthorized',
    component: UnauthorisedComponent,
    title: 'Un-Authorised',
  },
];
