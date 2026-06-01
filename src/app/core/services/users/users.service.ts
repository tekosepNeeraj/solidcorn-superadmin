  import { Injectable } from '@angular/core';
  import { HttpClient } from '@angular/common/http';
  import { Observable, map } from 'rxjs';
  import { environment } from '../../../../environments/environment';
  import { UsersList, UsersDTO } from '../../model/UserModel';

  type ApiResponse<T> = { data: T };

  @Injectable({
    providedIn: 'root',
  })
  export class UsersService {
    readonly apiUrl = environment.mobileDashboardURL;

    constructor(private http: HttpClient) {}

    // addRole(data: any): Observable<any> {
    //   return this.http.post(`${this.apiUrl}admin/roles`, data);
    // }

    createUser(data: any): Observable<any> {
      return this.http.post(`${this.apiUrl}admin/users`, data);
    }
    // updateRole(id: number, data: any): Observable<any> {
    //   return this.http.put(`${this.apiUrl}admin/roles/${id}`, data);
    // }

    // getAllRoles(): Observable<any> {
    //   return this.http.get<{ data: any[] }>(`${this.apiUrl}admin/roles`).pipe(
    //     map((roles) =>
    //       roles.data.map((role: any) => ({
    //         id: role.id,
    //         name: role.name,
    //       })),
    //     ),
    //   );
    // }

    // getFullAllRoles(): Observable<any> {
    //   return this.http.get<{ data: any[] }>(`${this.apiUrl}admin/roles`);
    // }

    // getPermissionByRole(id: number): Observable<any> {
    //   return this.http.get(`${this.apiUrl}admin/roles/${id}`);
    // }

    // // AllUsers(): Observable<any> {
    // //   return this.http.get<>(`${this.apiUrl}admin/users`)
    // //     .pipe( map((res) => res.data.map((userDto) => UsersList.fromJson(userDto))));
    // // }

    // deleteRole(id: number): Observable<any> {
    //   return this.http.delete(`${this.apiUrl}admin/roles/${id}`);
    // }

    getMobileRecords(username: string): Observable<any> {
        return this.http.get(
          `${this.apiUrl}profile/${username}`
        );
    }
  }
