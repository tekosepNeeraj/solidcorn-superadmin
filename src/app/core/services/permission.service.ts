import { Injectable } from '@angular/core';
@Injectable({
  providedIn: 'root',
})
export class PermissionService {
  private Ispermissions = JSON.parse(
    localStorage.getItem('permissions') || '{}',
  );

  // hasPermission(module: string, action: string): boolean {

  //   if (!this.Ispermissions || !this.Ispermissions[module]) return false;
  //   const modulePermissions = this.Ispermissions[module];
  //   console.log("this.Ispermissions :",this.Ispermissions);
  //   console.log('module ::', module,);
  //   console.log('action :::', action);
  //   if (Array.isArray(modulePermissions)) {
  //     return modulePermissions.some(
  //       (p: any) => p[action] === true || p[action] === 'true',
  //     );
  //   }
  //   if (typeof modulePermissions === 'object') {
  //     return (
  //       modulePermissions[action] === true ||
  //       modulePermissions[action] === 'true'
  //     );
  //   }
  //   return false;
  // }

  hasPermission(module: string, action: string,roleOwner:string): boolean {
    const permissions = JSON.parse(
      localStorage.getItem('userPermissions') || '{}',
    );
 
    if (roleOwner === 'OWNER' || roleOwner === 'SUPERADMIN') {
      return true;
    }
    if (!permissions[module]) return false;

    const modulePermissions = permissions[module];

    if (
      modulePermissions.manage === true ||
      modulePermissions.manage === 'true' ||
      modulePermissions.view === true ||
      modulePermissions.view === 'true'
    ) {
      return true;
    }

    return (
      modulePermissions[action] === true || modulePermissions[action] === 'true'
    );
  }
}
