import {
  AfterViewInit,
  Component,
  OnDestroy,
  OnInit,
  Renderer2,
  ViewEncapsulation,
  Output, EventEmitter,
  HostListener,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  debounceTime,
  distinctUntilChanged,
  Subject,
  Subscription,
} from 'rxjs';
import {BreadcrumbService} from '../../../../core/services/breadcrumb/breadcrumb.service'
import { CommonModule } from '@angular/common';
import { BreadcrumbComponent } from '../../breadcrumb/breadcrumb.component';
import { HeaderConfig } from '../../../../core/model/header.model';
import { HeaderService } from '../../../../core/services/header/header.service';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { GlobalsearchService } from '../../../services/globalsearch/globalsearch.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule,
    BreadcrumbComponent,
    RouterLink,
    FormsModule,
    ReactiveFormsModule,
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
  encapsulation: ViewEncapsulation.None,
})
export class HeaderComponent implements OnInit, OnDestroy {
  newbrdcrmb!: number;
  private sub!: Subscription;
  displaybread!: number | null;
  private subone!: Subscription;
  received: boolean = false;
  breadCrumbList: any[] = [];
  header: HeaderConfig | null = null;
  loginWelcomeName: string = '';
  searchControl = new FormControl('');
  isMobileSearchOpen = false;

  @Output() menuToggle = new EventEmitter<void>();

  constructor(
    private renderer: Renderer2,
    private _router: Router,
    private _breadcrumbservice: BreadcrumbService,
    private headerService: HeaderService,
    private route: ActivatedRoute,
    private _globalSearchService: GlobalsearchService,
  ) {
    this.headerService.header$.subscribe((config: any) => {
      this.header = config;
    });
  }

  ngOnInit() {
    this.searchControl.valueChanges
      .pipe(debounceTime(400), distinctUntilChanged())
      .subscribe((value) => {
        const url = this._router.url;
        let scope: 'users' | 'leads' | 'assets' | 'reviews' | 'industry';
        if (url.includes('/users')) scope = 'users';
        else if (url.includes('/leads')) scope = 'leads';
        else if (url.includes('/assets')) scope = 'assets';
        else if (url.includes('/reviews')) scope = 'reviews';
        else if (url.includes('/industries')) scope = 'industry';
        else return;
        this._globalSearchService.updateSearch(scope, value ?? '');
      });

    this.loginWelcomeName = localStorage.getItem('welcomeName') ?? '';
    this.sub = this._breadcrumbservice.buttonSubject.subscribe(
      (value: boolean) => {
        this.received = value;
      },
    );

    this.sub = this._breadcrumbservice.newBreadCrumb.subscribe(
      (value: number) => {
        this.newbrdcrmb = value;
      },
    );
  }

  handleAction(action?: string) {
    if (!action) return;

    this._router.navigate([action], { relativeTo: this.route });
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }
  openMenu() {
    this.menuToggle.emit();
  }
  openMobileSearch() {
    if (window.innerWidth < 1200) {
      this.isMobileSearchOpen = true;
    }
  }

  closeMobileSearch() {
    this.isMobileSearchOpen = false;
  }
  @HostListener('document:keydown.escape')
  handleEscape() {
    if (this.isMobileSearchOpen) {
      this.closeMobileSearch();
    }
  }
}
