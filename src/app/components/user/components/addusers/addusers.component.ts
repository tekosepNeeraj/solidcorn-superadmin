import { CommonModule, Location } from '@angular/common';
import { Component } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
// import { ButtonComponent } from '../../shared/components/button/button.component';
// import { UsersService } from '../../core/services/users/users.service';
// import { SnackbarService } from '../../shared/services/snackbar.service';
// import { HttpService } from '../../core/services/http/http.service';
// import { environment } from '../../../environments/environment';
// import { BreadcrumbComponent } from '../../shared/components/breadcrumb/breadcrumb.component';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { ConfirmationService, MessageService } from 'primeng/api';
// import { StateService } from '../../core/services/state/state.service';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
// import { UpgradeComponent } from '../../shared/components/upgrade/upgrade.component';
// import { OpendialogService } from '../../shared/services/dialog/opendialog.service';
// import { BodyComponent } from '../../shared/components/layouts/body/body.component';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import { take } from 'rxjs/operators';

import * as UsersActions from '../../../../core/store/users/users.actions'
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { BreadcrumbComponent } from '../../../../shared/components/breadcrumb/breadcrumb.component';
import { BodyComponent } from '../../../../shared/components/layouts/body/body.component';
import { environment } from '../../../../../environments/environment';
import { OpendialogService } from '../../../../shared/services/dialog/opendialog.service';
import { StateService } from '../../../../core/services/state/state.service';
import { HttpService } from '../../../../core/services/http/http.service';
import { SnackbarService } from '../../../../shared/services/snackbar.service';
import { UsersService } from '../../../../core/services/users/users.service';

@Component({
  selector: 'app-addusers',
  standalone: true,
  imports: [
    RouterLink,
    CommonModule,
    ReactiveFormsModule,
    ButtonComponent,
    BreadcrumbComponent,
    ProgressSpinnerModule,
    BodyComponent,
  ],
  templateUrl: './addusers.component.html',
  styleUrl: './addusers.component.css',
  providers: [DialogService],
})
export class AddusersComponent {
  userForm!: FormGroup;
  submitted = false;
  roleList: any[] = [];
  formStatus: boolean = true;
  companyId: number = 0;
  private apiUrl: string = environment.apiUrl;
  loading: boolean = false;
  userId: number = 0;
  userData: any;
  btnLabel: string = 'Save';
  btnAction: string = 'save';
  ref: DynamicDialogRef | undefined;
  totalUser: number = 0;

  userLimit: number = 0;
  constructor(
    private fb: FormBuilder,
    private _router: Router,
    private _userservice: UsersService,
    private _snackbar: SnackbarService,
    private _httpservice: HttpService,
    private _location: Location,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private _loaderService: StateService,
    private _opendialog: OpendialogService,
    private store: Store,
    private actions$: Actions,
  ) {}

  get f() {
    return this.userForm.controls;
  }
  ngOnInit() {
    this.totalUser = Number(localStorage.getItem('totalUser'));
    const features = JSON.parse(localStorage.getItem('features') || '{}');
    this.userLimit = features.limits.users.max;
    const nav = this._router.getCurrentNavigation();
    this.userId =
      nav?.extras.state?.['userId'] ?? history.state['userId'] ?? null;
    this.userData =
      nav?.extras.state?.['userData'] ?? history.state['userData'] ?? null;
    this.setInitialForm(this.userId, this.userData);
    if (this.userId) {
      this.btnAction = 'update';
    }



    this.getRoles();
    this.userForm.statusChanges.subscribe((formdata) => {
      if (formdata === 'VALID') {
        this.formStatus = false;
      } else {
        this.formStatus = true;
      }
    });
  }

      onToggleStatus(event: Event) {
  const checked = (event.target as HTMLInputElement).checked;
  this.userForm.get('isActive')?.setValue(checked ? 'true' : 'false');
}

  onSubmit() {
    this.submitted = true;
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }
    this.showLaoder();

    const payload = {
      ...this.userForm.value,
      roleId: Number(this.userForm.value.roleId),
    };
    if (this.totalUser <= this.userLimit) {
      this.createUser(payload);
    } else {
      this.openDialog();
    }
  }

  handleAction(action: string, event: Event) {
    switch (action) {
      case 'back':
        this.redirectToUserList();
        break;
      case 'save':
        this.onSubmit();
        break;
      case 'update':
        this.onUpdate();
        break;
      case 'cancel':
        this.redirectToUserList();
        break;

      default:
        console.warn('Unknown action');
    }
  }

  redirectToUserList() {
    this._router.navigate(['/users']);
  }

  // onUpdate() {
  //   this.showLaoder();
  //   this.submitted = true;
  //   if (!this.userForm.invalid) {
  //     const payload = {
  //       email: this.userForm.value.email,
  //       isActive: this.userForm.value.isActive,
  //       name: this.userForm.value.name,
  //       password: this.userForm.value.password,
  //       roleId: Number(this.userForm.value.roleId),
  //     };
  //     this._httpservice
  //       .put(`${this.apiUrl}admin/users/`, this.userForm.value.userId, payload)
  //       .subscribe({
  //         next: (res: any) => {
  //           if (res.status != 'error') {
  //             this.loading = false;
  //             this.messageService.add({
  //               severity: 'success',
  //               summary: 'Success',
  //               detail: res.message,
  //             });
  //             this.goBack();
  //           } else {
  //             this.messageService.add({
  //               severity: 'error',
  //               summary: 'Error',
  //               detail: res.message,
  //             });
  //           }
  //         },
  //         error: () => {
  //           this.hideLoader();
  //         },
  //       });
  //   }
  // }

  onUpdate() {
    this.submitted = true;

    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    this.showLaoder();

    const payload = {
      email: this.userForm.value.email,
      isActive: this.userForm.value.isActive,
      name: this.userForm.value.name,
      password: this.userForm.value.password,
      roleId: Number(this.userForm.value.roleId),
    };

    this.store.dispatch(
      UsersActions.updateUser({
        id: this.userForm.value.userId,
        user: payload,
      }),
    );
    this.actions$
      .pipe(ofType(UsersActions.updateUserSuccess), take(1))
      .subscribe((res: any) => {
        this.hideLoader();
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'User updated successfully',
        });
        this.goBack();
      });

    this.actions$
      .pipe(ofType(UsersActions.updateUserFailure), take(1))
      .subscribe((err: any) => {
        this.hideLoader();
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Update failed',
        });
      });
  }

  getRoles() {
    this._httpservice.get(`${this.apiUrl}admin/roles`).subscribe({
      next: (res: any) => {
        this.roleList = res.data;
      },
    });
  }

  openDialog() {
    this._opendialog.openUpgradeDialog();
  }

  createUser(payload: any) {
    this._httpservice.post(`${this.apiUrl}admin/users`, payload).subscribe({
      next: (res: any) => {
        if (res.status != 'error') {
          this.loading = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: res.message,
          });
          this.goBack();
        } else {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: res.message,
          });
        }
      },
      error: () => {
        this.hideLoader();
      },
    });
  }

  setInitialForm(id?: number, data?: any) {
    if (id != null && id > 0 && data != null && data != undefined) {
      this.userForm = this.fb.group({
        name: [data.name, [Validators.required]],
        email: [data.email, [Validators.required, Validators.email]],
        password: ['', [Validators.required]],
        roleId: [data.role.id, Validators.required],
        isActive: [data.role.isActive, Validators.required],
        userId: [data.id],
      });
      this.changeButtonProperty();
    } else {
      this.userForm = this.fb.group({
        name: ['', [Validators.required]],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required]],
        roleId: ['', Validators.required],
        isActive: [true, Validators.required],
      });
    }
  }
  changeButtonProperty() {
    this.btnLabel = 'Update';
    this.btnAction = 'update';
  }

  goBack() {
    this.hideLoader();
    this._location.back();
  }
  showLaoder() {
    this._loaderService.showLoader();
  }
  hideLoader() {
    this._loaderService.hideLoader();
  }
}
