import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface BreadcrumbItem {
  label: string;
  link?: string;
}

@Injectable({
  providedIn: 'root',
})
export class BreadcrumbService {

  private breadcrumbSubject = new BehaviorSubject<BreadcrumbItem[]>([]);
  breadcrumb$ = this.breadcrumbSubject.asObservable();

  breadcrumbData=new BehaviorSubject<any>([]);
  BreadCrumbVisibility = new BehaviorSubject<number>(1);

  buttonSubject = new BehaviorSubject<boolean>(false);
  newBreadCrumb = new BehaviorSubject<number>(1);
  oldBreadCrumb = new BehaviorSubject<number>(0);
  loaderSubject=new BehaviorSubject<boolean>(false);

  btnLableSubject=new BehaviorSubject<string>('Add New Lead');
  componentIdentifySubject=new BehaviorSubject<string>('lead');

  setBreadcrumb(data: BreadcrumbItem[]) {
    this.breadcrumbSubject.next(data);
  }

  clear() {
    this.breadcrumbSubject.next([]);
  }
}
