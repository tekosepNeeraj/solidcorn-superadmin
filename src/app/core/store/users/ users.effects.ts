import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { switchMap, map, catchError, withLatestFrom, filter } from 'rxjs/operators';
import { of } from 'rxjs';
import * as UsersActions from './users.actions';
import { HttpService } from '../../services/http/http.service';
import { environment } from '../../../../environments/environment';
import { Store } from '@ngrx/store';
import { selectUsersLoaded } from './users.selectors';


@Injectable()
export class UsersEffects {
  apiUrl = environment.apiUrl;
  constructor(
    private actions$: Actions,
    private http: HttpService,
    private store: Store,
  ) {}

  addUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.addUser),

      switchMap((action) =>
        this.http.post(`${this.apiUrl}admin/users`, action.user).pipe(
          map((res: any) => UsersActions.addUserSuccess({ user: res.data })),
          catchError((error) => of(UsersActions.addUserFailure({ error }))),
        ),
      ),
    ),
  );

  updateUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.updateUser),
      switchMap((action) =>
        this.http
          .put(`${this.apiUrl}admin/users/`, action.id, action.user)
          .pipe(
            map((res: any) =>
              UsersActions.updateUserSuccess({ user: res.data }),
            ),
            catchError((error) =>
              of(UsersActions.updateUserFailure({ error })),
            ),
          ),
      ),
    ),
  );

  loadUsers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.loadUsers),

      withLatestFrom(this.store.select(selectUsersLoaded)),

      filter(([action, loaded]) => !loaded),

      switchMap(() =>
        this.http
          .get(`${this.apiUrl}admin/users`)
          .pipe(
            map((res: any) =>
              UsersActions.loadUsersSuccess({ users: res.data }),
            ),
          ),
      ),
    ),
  );

  deleteUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.deleteUser),

      switchMap((action) =>
        this.http.delete(`${this.apiUrl}admin/users/`, action.id).pipe(
          map(() => UsersActions.deleteUserSuccess({ id: action.id })),

          catchError((error) => of(UsersActions.deleteUserFailure({ error }))),
        ),
      ),
    ),
  );
}

