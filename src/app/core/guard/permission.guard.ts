import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { PermissionService } from '../services/permission.service';
import { OpendialogService } from '../../shared/services/dialog/opendialog.service';

     export const permissionGuard: CanActivateFn = (route, state) => {
       const _permissionservice = inject(PermissionService);
       const _dialogService = inject(OpendialogService);
       const _router = inject(Router);
      const isRole = localStorage.getItem('role') ?? '';

       // const permissionData = _router.data;

       const module = route.data['module'];
       const action = route.data['action'];

       if(isRole === 'SUPERADMIN'){
           return true;
       }

       if (isRole != 'OWNER') {
         if (!module || !action) {
           //  console.warn('Guard missing module or action in route data.');
           //  _router.navigate(['/unauthorized']);
           _dialogService.openAuthorizedDialog();
           return false;
         }
       }
      //  if(){

      //  }

       const hasAccess = _permissionservice.hasPermission(
         module,
         action,
         isRole,
       );
       if (!hasAccess) {
         //  _router.navigate(['/unauthorized']);
         _dialogService.openAuthorizedDialog();
         return false;
       }
       return true;
     };
