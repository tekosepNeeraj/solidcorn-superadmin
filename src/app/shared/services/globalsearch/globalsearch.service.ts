import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class GlobalsearchService {
  private searchSubject = new BehaviorSubject<{ scope: string; value: string }>(
    { scope: '', value: '' },
  );
  search$ = this.searchSubject.asObservable();

  constructor() {}

  updateSearch(
    scope: 'users' | 'leads' | 'assets' | 'reviews' | 'industry',
    value: string,
  ) {
    this.searchSubject.next({
      scope,
      value: value.trim(),
    });
  }

  clearSearch(scope: string) {
    this.searchSubject.next({
      scope,
      value: '',
    });
  }
}
