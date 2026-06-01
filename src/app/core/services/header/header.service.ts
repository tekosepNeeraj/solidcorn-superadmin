import { Injectable } from '@angular/core';
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router';
import { BehaviorSubject, filter } from 'rxjs';
import { HeaderConfig } from '../../model/header.model';

@Injectable({ providedIn: 'root' })
export class HeaderService {
  private headerSubject = new BehaviorSubject<HeaderConfig | null>(null);
  header$ = this.headerSubject.asObservable();

  constructor(private router: Router, private route: ActivatedRoute) {

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        const activeRoute = this.getDeepestRoute(this.route);
        const headerConfig = activeRoute.snapshot.data['header'] || null;
        this.headerSubject.next(headerConfig);
      });
  }

  private getDeepestRoute(route: ActivatedRoute): ActivatedRoute {
    while (route.firstChild) {
      route = route.firstChild;
    }
    return route;
  }
}

