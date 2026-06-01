import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  Router,
  NavigationEnd,
  RouterModule,
  RouterLink,
} from '@angular/router';
import { filter } from 'rxjs/operators';
import { ConfirmationService, MessageService } from 'primeng/api';

import { SnackbarService } from '../../../services/snackbar.service';
import { AuthService } from '../../../../core/services/auth/auth.service';
import { environment } from '../../../../../environments/environment';
import { ConfirmService } from '../../../services/alert/confirmation.service';
import { OpendialogService } from '../../../services/dialog/opendialog.service';
import { HttpService } from '../../../../core/services/http/http.service';
import { Store } from '@ngrx/store';
import * as UserActions from '../../../../core/store/users/users.actions';
import { Actions } from '@ngrx/effects';
import { PermissionService } from '../../../../core/services/permission.service';


@Component({
  selector: 'app-sidebar',
  standalone: true,
  templateUrl: './sidebar.component.html',
  imports: [RouterModule, CommonModule, RouterLink],
  styleUrl: './sidebar.component.css',
})
export class SidebarComponent implements OnInit {
  activeMenu: string = 'dashboard';
  submenuOpen = false;
  accountMenuOpen = false;
  loading: Boolean = false;
  isRole?: string = '';
  userName: string = '';
  isPlan: string = 'free';
  frontUrl: string = environment.frontWebUrl;
  isVisiblePlan: boolean = true;
  myrole: string = 'AGENTS';

  constructor(
    private router: Router,
    private _snackBar: SnackbarService,
    private _router: Router,
    private _authService: AuthService,
    private _messageService: MessageService,
    private _alertService: ConfirmService,
    private _dialogService: OpendialogService,
    private _httpService: HttpService,
    private store: Store,
    private _permissionService: PermissionService,
  ) {}

  ngOnInit(): void {
    this.setMenuFromUrl(this.router.url);
    this.isRole = localStorage.getItem('role') ?? '';
    this.userName = localStorage.getItem('userName') ?? '';    
    this.router.events
      .pipe(
        filter(
          (event): event is NavigationEnd => event instanceof NavigationEnd,
        ),
      )
      .subscribe((event) => {
        this.setMenuFromUrl(event.urlAfterRedirects);
      });
    const plan = JSON.parse(localStorage.getItem('features') || '{}');
    this.isPlan = plan.subscription?.planCode;
    this.myrole = localStorage.getItem('role') ?? '';
    this.setVisibility();
  }
  setVisibility() {
    if (this.myrole === 'SUPERADMIN') {
      this.isVisiblePlan = false;
    } else {
      this.isVisiblePlan = this.isPlan === 'free';
    }
  }

  private setMenuFromUrl(url: string) {
    if (url.startsWith('/dashboard')) {
      this.activeMenu = 'dashboard';
    } else if (url.startsWith('/analytics')) {
      this.activeMenu = 'analytics';
    } else if (url.startsWith('/leads')) {
      this.activeMenu = 'leads';
    } else if (url.startsWith('/users')) {
      this.activeMenu = 'users';
    } else if (url.startsWith('/products')) {
      this.activeMenu = 'products';
    } else if (url.startsWith('/setting')) {
      this.activeMenu = 'settings';
      this.submenuOpen = true;
    }
  }

  canShowSettings(): boolean {
    return (
      this.canShowRolesPermissions() ||
      this.canShowIndustries() ||
      this.canShowCustomFields()
    );
  }

  canShowRolesPermissions(): boolean {
    return this.isRole === 'OWNER' || this.isRole === 'SUPERADMIN';
  }

  canShowIndustries(): boolean {
    return this.isRole === 'SUPERADMIN';
  }

  canShowCustomFields(): boolean {
    return (
      this.isRole === 'OWNER' ||
      this.isRole === 'SUPERADMIN' ||
      this._permissionService.hasPermission('setting', 'manage', this.isRole || '')
    );
  }

  toggleSubmenu(event: Event) {
    event.preventDefault();
    this.submenuOpen = !this.submenuOpen;
  }

  reDirect() {
    if (this.userName && this.userName.trim() !== '') {
      const url = `${this.frontUrl}/${this.userName}`;
      window.open(url, '_blank');
    }
  }
  upgradeYourPlan() {
    const messages = {
      title: 'Unlock More Power for Your Business',
      description:
        'Upgrade your plan to unlock powerful tools that help you manage more leads, automate workflows, and grow your business faster.',
    };
    this._dialogService.openUpgradeDialog(messages);
  }

  toggleAccountMenu(event: Event) {
    event.preventDefault();
    this.accountMenuOpen = !this.accountMenuOpen;
  }

  logout(event: Event) {
    this._alertService.delete(
      event,
      {
        header: 'Sign out',
        message:
          'You will be logged out of your account. Do you want to continue?',
        acceptLabel: 'Yes, Logout',
        rejectLabel: 'Cancel',
        acceptIcon: 'pi pi-sign-out',
        acceptButtonClass: 'p-button-danger logout-btn',
        rejectButtonClass: 'p-button-text',
      },
      () => {
        this.logoutMe();
      },
    );
  }

  private logoutMe() {
    this.store.dispatch(UserActions.clearUsers());
    this._authService.logOut();
  }
}
