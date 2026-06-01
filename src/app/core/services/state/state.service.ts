import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class StateService {
  constructor() {}

  private loaderSubject = new BehaviorSubject<boolean>(false);
  loader$ = this.loaderSubject.asObservable();

  private leadLimitSubject = new BehaviorSubject<number>(0);
  reviewMaskLimit$ = this.leadLimitSubject.asObservable();

  // Behavior Subject for Lead
  private totalLeadSubject = new BehaviorSubject<number>(0);
  totalLead$ = this.totalLeadSubject.asObservable();

  // Behavior Subject for User
  private totalUserSubject = new BehaviorSubject<number>(0);
  totalUser$ = this.totalUserSubject.asObservable();

  // Behavior Subject for Product
  private totalProductSubject = new BehaviorSubject<number>(0);
  totalProduct$ = this.totalProductSubject.asObservable();

  // Identify leads/users/product
  private featureSubject = new BehaviorSubject<number>(0);
  feature$ = this.featureSubject.asObservable();

  leadNote$ = new BehaviorSubject<string>('');

  idLead$ = new BehaviorSubject<number>(0);

  leadListing$ = new BehaviorSubject<any>([]);

  leadInfo$ = new BehaviorSubject<any>([]);

  isLeadDeleted$ = new BehaviorSubject<number>(0);

  userList$=new BehaviorSubject<any>([]);

  refreshOnpayment$=new BehaviorSubject<number>(0);

  private customFields$=new BehaviorSubject<any>([]);
  customFieldsObs$=this.customFields$.asObservable();

  showLoader() {
    this.loaderSubject.next(true);
  }
  hideLoader() {
    this.loaderSubject.next(false);
  }

  setLeadLimit(limit: number): void {
    this.leadLimitSubject.next(limit);
  }

  /** GET current value (sync) */
  getLeadLimit(): number {
    return this.leadLimitSubject.value;
  }

  // set total lead
  setTotalLead(lead: number) {
    this.totalLeadSubject.next(lead);
  }

  // get total lead
  getTotalLEad() {
    return this.totalLeadSubject.value;
  }

  //set total user
  setTotalUser(user: number) {
    this.totalUserSubject.next(user);
  }

  // get total user
  getTotalUser() {
    return this.totalUserSubject.value;
  }

  // set total product
  setTotalProduct(product: number) {
    this.totalProductSubject.next(product);
  }

  // get total product
  getTotalProduct() {
    return this.totalProductSubject.value;
  }

  // set fearure
  setFeature(feature: number) {
    this.featureSubject.next(feature);
  }

  // get feature
  getFeature() {
    return this.featureSubject.value;
  }

  setCustomFields(data:any[]){
    this.customFields$.next(data);
  }
}
