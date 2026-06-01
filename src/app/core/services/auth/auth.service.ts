  import { Injectable } from "@angular/core";
  import { Router } from "@angular/router";
  import { BehaviorSubject } from "rxjs";

  @Injectable({
    providedIn: 'root',
  })
  export class AuthService {
    private isLoggedIn = new BehaviorSubject<boolean>(false);

    constructor(private _router: Router) {
      this.restoreLogin();
    }

    private restoreLogin() {
      const token = localStorage.getItem('authToken');
      if (token) {
        this.isLoggedIn.next(true);
      }
    }

    authLogin(res: any) {
      localStorage.setItem('welcomeName', res.user.name);
      localStorage.setItem('authToken', res.access_token);
      localStorage.setItem('companyId', res.user.companyId);
      localStorage.setItem('email', res.user.email);
      localStorage.setItem('role', res.user.role);
      localStorage.setItem('idUser', res.user.id);
      localStorage.setItem('userName', res.user.username);
      localStorage.setItem('userPermissions', JSON.stringify(res.permissions));
      this.isLoggedIn.next(true);
    }

    get isLoggedIn$() {
      return this.isLoggedIn.asObservable();
    }

    isAuthenticated(): boolean {
      return !!localStorage.getItem('authToken');
    }

    logOut() {
      localStorage.setItem('welcomeName', '');
      localStorage.setItem('authToken', '');
      localStorage.setItem('companyId', '');
      localStorage.setItem('userPermissions', '');
      localStorage.setItem('role', '');
      localStorage.clear();
      this.isLoggedIn.next(false);
      this._router.navigate(['/sign-in']);
    }
  }
