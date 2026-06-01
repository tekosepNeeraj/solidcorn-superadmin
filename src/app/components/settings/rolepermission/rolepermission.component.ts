import { Component } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { PaginatorModule } from 'primeng/paginator';
import { ButtonModule } from 'primeng/button';
import { SkeletonModule } from 'primeng/skeleton';
import { UsersService } from '../../../core/services/users/users.service';
import { SnackbarService } from '../../../shared/services/snackbar.service';
import { BreadcrumbService } from '../../../core/services/breadcrumb/breadcrumb.service';
import { HttpService } from '../../../core/services/http/http.service';
import { MessageService } from 'primeng/api';
import { ConfirmService } from '../../../shared/services/alert/confirmation.service';
import { StateService } from '../../../core/services/state/state.service';

@Component({
  selector: 'app-rolepermission',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    PaginatorModule,
    ButtonModule,
    SkeletonModule,
  ],
  templateUrl: './rolepermission.component.html',
  styleUrl: './rolepermission.component.css'
})
export class RolepermissionComponent {

   roleList: any[] = [];
    first: number = 0;
    rows: number = 10;
    totalRecords: number = 120;
    rowsPerPage = 10;
    currentPage = 1;
    loading: boolean = true;
    private apiUrl: string = environment.apiUrl;
    constructor(
      private _userservice: UsersService,
      private _route: Router,
      private _snackbarservice: SnackbarService,
      private _breadcrumbservice: BreadcrumbService,
      private _httpService: HttpService,
      private messageService: MessageService,
      private _alertService: ConfirmService,
      private _stateService: StateService,
    ) {}
  
    ngOnInit() {
      this.getRoles();
      this.sendReactiveData();
      this._stateService.setFeature(5);
    }
  
    getRoles() {
      this._httpService.get(`${this.apiUrl}admin/roles`).subscribe({
        next: (res: any) => {
          this.loading = false;
          this.roleList = Array.isArray(res?.data) ? res.data : [];
        },
        error: (err: any) => {
          this.loading = false;
          this.roleList = [];
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: err?.error?.message || 'Unable to load roles.',
          });
        },
      });
    }
  
    onUpdate(id: number) {
      this._route.navigate(['setting/update-roles-permissions'], {
        state: { roleId: id },
      });
    }
  
    onPageChange(event: any) {
      this.currentPage = event.page + 1;
    }
  
    onDelete(event: Event, id: number, title: string) {
      this._alertService.delete(
        event,
        {
          data: id,
          header: 'Delete Role',
          message: `Are you sure you want to delete this <b>${title}</b> role?`,
          acceptLabel: 'Delete',
        },
        () => {
          this.deleteRole(id);
        },
      );
    }
  
    deleteRole(id: number) {
      this._httpService
        .delete(`${this.apiUrl}admin/roles/`, id)
        .subscribe((res) => {
          if (res?.status_code === 200 || res?.status === 'success') {
            this.messageService.add({
              severity: 'success',
              summary: 'Deleted',
              detail: res.message || 'Role deleted successfully.',
            });
            this.getRoles();
          }
        }, (err: any) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: err?.error?.message || 'Unable to delete role.',
          });
        });
    }
  
    sendReactiveData() {
      this._breadcrumbservice.BreadCrumbVisibility.next(2);
      this._breadcrumbservice.btnLableSubject.next('Add New Role');
      this._breadcrumbservice.componentIdentifySubject.next('role');
    }

}
