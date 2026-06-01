import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  FormsModule,
  NgForm,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { BodyComponent } from '../../../shared/components/layouts/body/body.component';
import { environment } from '../../../../environments/environment';
import { UsersService } from '../../../core/services/users/users.service';
import { SnackbarService } from '../../../shared/services/snackbar.service';
import { BreadcrumbService } from '../../../core/services/breadcrumb/breadcrumb.service';
import { HttpService } from '../../../core/services/http/http.service';


interface RolePermission {
  feature: string;
  roles: { [roleName: string]: boolean };
}

export interface Feature {
  feature: string;
  actions: {
    can_manage: boolean;
    can_view: boolean;
    can_add: boolean;
    can_delete: boolean;
  };
}

@Component({
  selector: 'app-addrolespermissions',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, ReactiveFormsModule,BodyComponent],
  templateUrl: './addrolespermissions.component.html',
  styleUrl: './addrolespermissions.component.css',
})
export class AddrolespermissionsComponent {
  conditionChecked: any;
  permissiondata: any;
  newPermissionData: any;
  submitted: boolean = false;
  roleForm: any;
  roleId: any = null;
  loading: boolean = false;
  saving: boolean = false;
  private readonly apiUrl: string = environment.apiUrl;

  actions: string[] = ['manage', 'view', 'add', 'delete'];
  featuresData: Feature[] = [
    {
      feature: 'Leads',
      actions: {
        can_manage: false,
        can_view: false,
        can_add: false,
        can_delete: false,
      },
    },
    {
      feature: 'Users',
      actions: {
        can_manage: false,
        can_view: false,
        can_add: false,
        can_delete: false,
      },
    },
    {
      feature: 'Assets',
      actions: {
        can_manage: false,
        can_view: false,
        can_add: false,
        can_delete: false,
      },
    },
    {
      feature: 'Reports',
      actions: {
        can_manage: false,
        can_view: false,
        can_add: false,
        can_delete: false,
      },
    },
    {
      feature: 'Settings',
      actions: {
        can_manage: false,
        can_view: false,
        can_add: false,
        can_delete: false,
      },
    },
  ];

  constructor(
    private _users: UsersService,
    private _snackbar: SnackbarService,
    private fb: FormBuilder,
    private _router: Router,
    private _breadcrumbservice: BreadcrumbService,
    private _httpService: HttpService,
    private _messageService: MessageService,
  ) {}

  ngOnInit() {
    const nav = this._router.getCurrentNavigation();
    this.roleId =
      nav?.extras.state?.['roleId'] ?? history.state['roleId'] ?? null;
    this.roleForm = this.fb.group({
      title: ['', Validators.required],
      permissions: this.fb.array([]),
    });
    if (this.roleId != null) {
      this.getPermission(this.roleId);
    } else {
      this.initFeatures(this.featuresData);
    }
    this.sendReactiveData();
  }

  get featuresArray(): FormArray {
    return this.roleForm.get('permissions') as FormArray;
  }

  initFeatures(features: any[]) {
    this.featuresArray.clear();

    features.forEach((ftr) => {
      const permissionsGroup = this.fb.group({
        manage: [ftr.can_manage ?? false],
        view: [ftr.can_view ?? false],
        add: [ftr.can_add ?? false],
        delete: [ftr.can_delete ?? false],
      });

      this.featuresArray.push(
        this.fb.group({
          id: [ftr.id],
          feature: [ftr.feature],
          permissions: permissionsGroup,
        }),
      );

      const manageCtrl = permissionsGroup.get('manage');

      if (ftr.can_manage) {
        ['view', 'add', 'delete'].forEach((ctrl) => {
          permissionsGroup.get(ctrl)?.setValue(true, { emitEvent: false });
          permissionsGroup.get(ctrl)?.disable({ emitEvent: false });
        });
      }

      manageCtrl?.valueChanges.subscribe((val: boolean) => {
        if (val) {
          ['view', 'add', 'delete'].forEach((ctrl) => {
            permissionsGroup.get(ctrl)?.setValue(true, { emitEvent: false });
            permissionsGroup.get(ctrl)?.disable({ emitEvent: false });
          });
        } else {
          ['view', 'add', 'delete'].forEach((ctrl) => {
            permissionsGroup.get(ctrl)?.setValue(false, { emitEvent: false });
            permissionsGroup.get(ctrl)?.enable({ emitEvent: false });
          });
        }
      });
    });
  }

  getActionKeys(actions: any): string[] {
    return Object.keys(actions);
  }

  onSavePermission() {
    this.submitted = true;

    if (this.roleForm.invalid) {
      this.roleForm.markAllAsTouched();
      this.hideErrorToaster('Please enter role title.');
      return;
    }

    const rawData = this.roleForm.getRawValue();
    const payload = {
      title: rawData.title,
      name: rawData.title,
      companyId: rawData.companyId,
      permissions: rawData.permissions.map((p: any) => ({
        feature: p.feature.toLowerCase(),
        can_manage: p.permissions.manage,
        can_view: p.permissions.view,
        can_add: p.permissions.add,
        can_delete: p.permissions.delete,
      })),
    };

    if (this.roleId) {
      this.OnUpdate(this.roleId, payload);
    } else {
      this.saveRole(payload);
    }
  }

  getPermission(id: number) {
    this.loading = true;
    this._httpService
      .getById(`${this.apiUrl}admin/roles/`, id)
      .subscribe((res: any) => {
        this.loading = false;
        if (this.isSuccessResponse(res)) {
          this.roleForm.patchValue({
            title: res.data.name || res.data.title,
          });
          this.initFeatures(res.data.permissions);
        } else {
          this._snackbar.show('something went wrong', 'error');
        }
      });
  }

  onCancel() {
    this._router.navigate(['/setting']);
  }

  saveRole(data: any) {
    this.saving = true;
    this._httpService.post(`${this.apiUrl}admin/roles`, data).subscribe({
      next: (res: any) => {
        this.saving = false;
        if (this.isSuccessResponse(res)) {
          this.showSuccessToaster(res.message || 'Role saved successfully');
          this._router.navigate(['/setting/role-permissions']);
        } else {
          this.hideErrorToaster(res.message || 'Unable to save role');
        }
      },
      error: (err) => {
        this.saving = false;
        this.hideErrorToaster(err?.error?.message || err?.message || 'Something went wrong');
      },
    });
  }

  OnUpdate(id: number, data: any) {
    this.saving = true;
    this._httpService
      .put(`${this.apiUrl}admin/roles/`, id, data)
      .subscribe((res) => {
        this.saving = false;
        if (this.isSuccessResponse(res)) {
          this.showSuccessToaster(res.message || 'Role updated successfully');
          this._router.navigate(['/setting/role-permissions']);
        } else {
          this.hideErrorToaster(res.message || 'Unable to update role');
        }
      }, (err) => {
        this.saving = false;
        this.hideErrorToaster(err?.error?.message || err?.message || 'Something went wrong');
      });
  }

  private isSuccessResponse(res: any): boolean {
    return (
      res?.status === 'success' ||
      res?.status_code === 200 ||
      res?.status_code === 201 ||
      res?.success === true
    );
  }

  sendReactiveData() {
    this._breadcrumbservice.BreadCrumbVisibility.next(1);
    this._breadcrumbservice.breadcrumbData.next([
      { label: 'Role & Permissions', link: '/add-roles-permissions' },
      { label: 'Add Role Permissions' },
    ]);
  }

  showSuccessToaster(message: string) {
    this._messageService.add({
      severity: 'success',
      summary: 'Success',
      detail: message,
    });
  }

  hideErrorToaster(message: string) {
    this._messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: message,
    });
  }
}
