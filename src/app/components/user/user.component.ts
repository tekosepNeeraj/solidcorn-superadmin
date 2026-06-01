import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { CommonModule } from '@angular/common';
import { PaginatorModule } from 'primeng/paginator';
import { PaginationComponent } from '../../shared/components/pagination/pagination.component';
import { SkeletonModule } from 'primeng/skeleton';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { LoaderComponent } from '../../shared/components/loader/loader/loader.component';
import { SkeletonComponent } from '../../shared/components/loader/skeleton/skeleton.component';
import { ToggleComponent } from '../../shared/components/typebutton/toggle/toggle.component';
import { selectUsers } from '../../core/store/users/users.selectors';
import { distinctUntilChanged, filter, map, Observable, Subject, take, takeUntil } from 'rxjs';
import { environment } from '../../../environments/environment';
import { HttpService } from '../../core/services/http/http.service';
import { BreadcrumbService } from '../../core/services/breadcrumb/breadcrumb.service';
import { MessageService } from 'primeng/api';
import { GlobalsearchService } from '../../shared/services/globalsearch/globalsearch.service';
import { ConfirmService } from '../../shared/services/alert/confirmation.service';
import { StateService } from '../../core/services/state/state.service';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import { deleteUser, loadUsers } from '../../core/store/users/users.actions';
import { UsersList } from '../../core/model/UserModel';
import * as UsersActions from '../../core/store/users/users.actions';

@Component({
  selector: 'app-user',
  standalone: true,
  imports: [
    RouterLink,
    ButtonComponent,
    CommonModule,
    PaginatorModule,
    PaginationComponent,
    SkeletonModule,
    ProgressSpinnerModule,
    LoaderComponent,
    SkeletonComponent,
    ToggleComponent,
  ],
  templateUrl: './user.component.html',
  styleUrl: './user.component.css'
})
export class UserComponent {

  users$: Observable<UsersList[]> = this.store.select(selectUsers);
    totalRecords = 0;
    rowsPerPage = 10;
    currentPage = 1;
    loading = true;
  
    private destroy$ = new Subject<void>();
  
    planCode = '';
    onsearch = false;
    idUser = '';
    myrole:string='AGENTS';
    showActionButton:boolean=false;
  
    private apiUrl = environment.apiUrl;
  
    constructor(
      private router: Router,
      private httpService: HttpService,
      private breadcrumbService: BreadcrumbService,
      private messageService: MessageService,
      private globalSearchService: GlobalsearchService,
      private alertService: ConfirmService,
      private stateService: StateService,
  
      private store: Store,
      private actions$: Actions,
    ) {}
  
    ngOnInit(): void {
      this.store.dispatch(loadUsers());
  
      /** Store data listen */
      this.users$
        .pipe(takeUntil(this.destroy$))
        .subscribe((users: UsersList[]) => {
          this.totalRecords = users.length;
  
          this.stateService.setFeature(3);
          this.stateService.setTotalUser(users.length);
          this.stateService.userList$.next(users);
  
          setTimeout(() => {
            this.loading = false;
            this.hideLoader();
          }, 300);
        });
  
      /** Breadcrumb setup */
      this.buttonVisibility();
      this.sendButtonInfo();
  
      /** Local storage data */
      this.idUser = localStorage.getItem('idUser') || '';
  
      const features = JSON.parse(localStorage.getItem('features') || '{}');
    
      this.planCode = features?.subscription?.planCode ?? '';
      this.myrole=localStorage.getItem('role') ?? '';
      if( this.planCode!='free' ||  this.myrole==='SUPERADMIN'){
        this.showActionButton=true;
      }
  
      /** Global search listener */
      this.globalSearchService.search$
        .pipe(
          filter((s) => s.scope === 'users'),
          map((s) => s.value),
          distinctUntilChanged(),
          takeUntil(this.destroy$),
        )
        .subscribe((searchTerm) => {
          if (searchTerm) {
            this.onsearch = true;
          }
        });
    }
  
    /** Navigate to add user */
    redirectToLead(): void {
      this.router.navigate(['/users/add-users']);
    }
  
    /** Edit user */
    OnEdit(userData: any, id: number): void {
      this.router.navigate(['users/edit-users'], {
        state: { userId: id, userData },
      });
    }
  
    /** Pagination */
    onPageChange(event: any): void {
      this.currentPage = event.page;
      this.rowsPerPage = event.rows;
    }
  
    /** Delete user */
    onDelete(event: Event, userId: number, title: string): void {
      this.alertService.delete(
        event,
        {
          data: userId,
          header: 'Delete User',
          message: `Are you sure you want to delete this <b>${title}</b> User?`,
          acceptLabel: 'Delete',
        },
        () => this.executeDeleteUser(userId),
      );
    }
  
    private executeDeleteUser(userId: number): void {
      console.log('sdfvsdfv :::=>');
  
      this.showLoader();
      this.store.dispatch(deleteUser({ id: userId }));
  
      this.actions$
        .pipe(ofType(UsersActions.deleteUserSuccess), take(1))
        .subscribe(() => {
          this.hideLoader();
          this.messageService.add({
            severity: 'success',
            summary: 'Deleted',
            detail: 'User deleted successfully',
          });
        });
  

      this.actions$
        .pipe(ofType(UsersActions.deleteUserFailure), take(1))
        .subscribe(() => {
          this.hideLoader();
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Delete failed',
          });
        });
    }
  
    /** Toggle status */
    onChangeStatus(event: any, id: number): void {
      this.httpService
        .patch(`${this.apiUrl}admin/users/${this.idUser}/status`, 0, {
          isActive: event.status,
        })
        .subscribe();
    }
  
    /** Breadcrumb */
    sendButtonInfo(): void {
      this.breadcrumbService.btnLableSubject.next('Add New User');
      this.breadcrumbService.componentIdentifySubject.next('user');
    }
  
    buttonVisibility(): void {
      this.breadcrumbService.BreadCrumbVisibility.next(2);
    }
  
    showLoader(): void {
      this.stateService.showLoader();
    }
  
    hideLoader(): void {
      this.stateService.hideLoader();
    }
  
    ngOnDestroy(): void {
      this.destroy$.next();
      this.destroy$.complete();
    }

}
