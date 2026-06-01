import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RoleService {
readonly apiUrl=environment.apiUrl;
  constructor(private _http:HttpClient) { }

  createRole(data:any):Observable<any>{
    return this._http.post(`${this.apiUrl}admin/roles`,data);

  }

}

