import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { HttpClient } from '@angular/common/http';
import { map, switchMap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import * as ActionsFile from './custom-fields.actions';
import { HttpService } from '../../services/http/http.service';
import { environment } from '../../../../environments/environment';

@Injectable()
export class CustomFieldsEffects {

constructor(private actions$: Actions,private http: HttpService,) {}
  private apiUrl =environment.apiUrl;

  loadCustomFields$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ActionsFile.loadCustomFields),

      switchMap(() =>
        this.http.get(`${this.apiUrl}admin/custom-fields`).pipe(
          map((res: any) =>
            res.data.filter((cf: any) => cf.isForCustomer)
          ),
          map((data) =>
            ActionsFile.loadCustomeFeildsSuccess({ data })
          ),
          catchError((error) =>
            of(ActionsFile.loadCustomFieldsFailed({ error }))
          )
        )
      )
    )
  );


}