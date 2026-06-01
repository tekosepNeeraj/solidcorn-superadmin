import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { delay, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class HttpService {
  constructor(private http: HttpClient) {}

  get(apiurt: string): Observable<any> {
    return this.http.get(apiurt);
  }

    getById(apiurt: string,id:number): Observable<any> {
    return this.http.get(apiurt+id);
  }
  post(apiurt: string, model: any): Observable<any> {
    return this.http.post(apiurt, model);
  }
  put(apiurt: string, id: number, model: any): Observable<any> {
    return this.http.put(apiurt + id, model);
  }

    putSec(apiurt: string, model: any): Observable<any> {
    return this.http.put(apiurt, model);
  }
  delete(apiurt: string, id: number): Observable<any> {
    return this.http.delete(apiurt + id);
  }

  patch(apiurt: string, id: number, model: any): Observable<any> {
    
    if (id > 0) {
      return this.http.patch(apiurt + id, model);
    } else {
      return this.http.patch(apiurt, model);
    }

}
  patchSec(apiurt: string, id: any, model: any): Observable<any> {
      return this.http.patch(apiurt + id, model);
}

  PostImage(url: string, data: FormData):Observable<any> {
    const token = localStorage.getItem('token');
    return this.http.post(url, data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
  PutImage(url: string, id: number, data: FormData) {
    const token = localStorage.getItem('token');
    return this.http.put(url + id, data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
}
