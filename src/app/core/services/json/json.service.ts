import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class JsonService {

  constructor(private http: HttpClient) {}
  getLeadStatus(): Observable<any>{
    return this.http.get('assets/data/leadStatus.json');
  }
}
