import { ChangeDetectorRef, Component, Renderer2 } from '@angular/core';

import Scrollbar from 'smooth-scrollbar';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { RouterModule } from '@angular/router';
import { HttpService } from '../../core/services/http/http.service';
import { environment } from '../../../environments/environment';
import { CardsComponent } from './components/cards/cards.component';
import { CommonModule } from '@angular/common';
import { StarhtmlPipe } from '../../shared/pipe/star/starhtml.pipe';
import { ProgressBarModule } from 'primeng/progressbar';
import { ProgressivebarComponent } from './components/progressivebar/progressivebar.component';
import { UsersService } from '../../core/services/users/users.service';
import { StateService } from '../../core/services/state/state.service';
import { OpendialogService } from '../../shared/services/dialog/opendialog.service';
import {MobileviewComponent} from '../../components/dashboard/components/mobileview/mobileview.component'
import { GraphComponent } from '../../shared/components/common/graph/graph.component';
import { RecentlistComponent } from '../../shared/components/common/recentlist/recentlist.component';
import { map, take } from 'rxjs';
import { Store } from '@ngrx/store';
import { loadCustomFields } from '../../core/store/custom-fields/custom-fields.actions';
import { selectCustomFields } from '../../core/store/custom-fields/custom-fields.selectors';
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    RouterModule,
    MobileviewComponent,
    CardsComponent,
    RecentlistComponent,
    GraphComponent,
    CommonModule,
    StarhtmlPipe,
    ProgressBarModule,
    ProgressivebarComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
  providers: [DialogService],
})
export class DashboardComponent {
  chartType: 'line' | 'bar' | 'pie' | 'doughnut' = 'line';
  isLoading: boolean = true;
  customFields$ = this.store.select(selectCustomFields);

  private apiUrl: string = environment.apiUrl;
  allAnalytics: any[] = [];
  userAnalytics: any[] = [];
  recentAnalytics: any = {};
  productAnalytics: any[] = [];
  leadAnalytics: any[] = [];
  reviewAnalytics: any[] = [];
  reviews: any;
  ratingTotal: any;
  avarageRating: any;
  positiveReviews: number = 0;
  neutralReview: number = 0;
  negativeReview: number = 0;
  profile: any = [];
  dashboardProfileAnalytics: any = {};
  isDashboardProfileAnalyticsLoading: boolean = false;
  recMobile: any = [];
  mobilePreviewData: any = {};
  currentDate: any;
  recentsRecords: any[] = [];
  salesOverviewRecords: any = null;
  productOverviewRecords: any[] = [];
  leadStatus: any[] = [];
  leadRecords: any[] = [];
  userName: string = '';
  assetsListing: any[] = [];
  profileRecords: any[] = [];
  myplan: string = 'free';
  myrole: string = 'AGENTS';

  constructor(
    private renderer: Renderer2,
    public dialogService: DialogService,
    private _httpService: HttpService,
    private cd: ChangeDetectorRef,
    private usersService: UsersService,
    private _stateService: StateService,
    private _dialogService: OpendialogService,
    private store: Store,
  ) {}

  get rating(): number {
    return Number(this.reviews?.averageRating ?? 0);
  }

  get fullStars(): number {
    return Math.floor(this.rating);
  }

  get hasHalfStar(): boolean {
    return this.rating % 1 >= 0.5;
  }

  get emptyStars(): number {
    return 5 - this.fullStars - (this.hasHalfStar ? 1 : 0);
  }

  get reviewDistributionCards() {
    return [
      {
        label: 'Positive',
        value: Number(this.positiveReviews || 0),
        icon: 'fa fa-thumbs-up',
        tone: 'review-positive',
      },
      {
        label: 'Neutral',
        value: Number(this.neutralReview || 0),
        icon: 'fa fa-minus-circle',
        tone: 'review-neutral',
      },
      {
        label: 'Negative',
        value: Number(this.negativeReview || 0),
        icon: 'fa fa-thumbs-down',
        tone: 'review-negative',
      },
    ];
  }

  get reviewConfidenceLabel(): string {
    if (this.rating >= 4.5) return 'Excellent';
    if (this.rating >= 4) return 'Strong';
    if (this.rating >= 3) return 'Steady';
    if (this.rating > 0) return 'Needs care';

    return 'No reviews yet';
  }

  get dashboardAnalyticsCards() {
    return [
      {
        label: 'Impressions',
        value: this.analyticsNumber(
          this.dashboardProfileAnalytics?.totalViews,
          this.profile?.impressions,
          this.profile?.views,
          this.profile?.totalViews,
        ),
        icon: 'fa fa-eye',
        tone: 'metric-blue',
        helper: 'Last 7 days',
      },
      {
        label: 'Clicks',
        value: this.analyticsNumber(
          this.dashboardProfileAnalytics?.totalClicks,
          this.profile?.clicks,
          this.profile?.totalClicks,
          this.profile?.ctaClicks,
        ),
        icon: 'fa fa-mouse-pointer',
        tone: 'metric-cyan',
        helper: 'Last 7 days',
      },
      {
        label: 'Leads',
        value: this.analyticsNumber(
          this.dashboardProfileAnalytics?.totalLeads,
          this.profile?.leads,
          this.profile?.totalLeads,
          (this.leadAnalytics as any)?.total,
        ),
        icon: 'fa fa-address-book',
        tone: 'metric-green',
        helper: 'Last 7 days',
      },
      {
        label: 'Visitors',
        value: this.analyticsNumber(
          this.dashboardProfileAnalytics?.uniqueVisitors,
          this.profile?.uniqueVisitors,
          this.profile?.visitors,
          this.profile?.totalVisitors,
        ),
        icon: 'fa fa-users',
        tone: 'metric-red',
        helper: 'Last 7 days',
      },
    ];
  }

  get dashboardAnalyticsMax(): number {
    return Math.max(
      ...this.dashboardAnalyticsCards.map((card) => Number(card.value || 0)),
      1,
    );
  }

  get dashboardEngagementRate(): number {
    const impressions = this.dashboardAnalyticsCards[0]?.value || 0;
    const clicks = this.dashboardAnalyticsCards[1]?.value || 0;

    if (!impressions) return 0;

    return Math.min(100, Math.round((clicks / impressions) * 100));
  }

  get dashboardLeadRate(): number {
    const clicks = this.dashboardAnalyticsCards[1]?.value || 0;
    const leads = this.dashboardAnalyticsCards[2]?.value || 0;

    if (!clicks) return 0;

    return Math.min(100, Math.round((leads / clicks) * 100));
  }

  analyticsProgress(value: number): number {
    if (!this.dashboardAnalyticsMax) return 0;

    return Math.max(4, Math.round((Number(value || 0) / this.dashboardAnalyticsMax) * 100));
  }

  private analyticsNumber(...values: any[]): number {
    const value = values.find((item) => item !== undefined && item !== null && item !== '');

    return Number(value || 0);
  }

  private normalizeDashboardProfileAnalytics(data: any) {
    const analytics = data || {};

    return {
      totalViews: Number(analytics.totalViews || 0),
      uniqueVisitors: Number(analytics.uniqueVisitors || 0),
      totalLeads: Number(analytics.totalLeads || 0),
      totalClicks: Number(analytics.totalClicks || 0),
    };
  }

  ngOnInit() {
    this.getAnalytics();
    this.getDashboardProfileAnalytics();
    this.phoneRecords();
    this.getleadList();
    this.profiles();
    this.assetstList();
    this.customFields();

    this._stateService.refreshOnpayment$.subscribe((val) => {
      if (val === 1) {
        this.getAnalytics();
        this.getDashboardProfileAnalytics();
      }
    });
  }

  initScrollbar(): void {
    if (navigator.platform.indexOf('Win') > -1) {
      const el = document.querySelector('#sidenav-scrollbar') as HTMLElement;
      if (el) {
        Scrollbar.init(el, { damping: 0.5 });
      }
    }
  }

  getAnalytics() {
    this._httpService
      .get(`${this.apiUrl}admin/dashboard`)
      .subscribe((res: any) => {
        if (res) {
          localStorage.setItem('features', JSON.stringify(res.data.features));

          this.allAnalytics = res.data.analytics;
          this.userAnalytics = res.data.analytics.users;
          this.leadAnalytics = res.data.analytics.leads;
          this.reviewAnalytics = res.data.analytics.reviews;
          this.productAnalytics = res.data.analytics.products;
          this.recentAnalytics = res.data.recent;
          this.reviews = res.data.analytics.reviews;
          this.profile = res.data.analytics.profile;
          this.ratingTotal = res.data.analytics.reviews.total;
          this.avarageRating = res.data.analytics.reviews.averageRating;
          this.positiveReviews = this.reviews.positiveReviewsPercent;
          this.neutralReview = this.reviews.neutralReviewsPercent;
          this.negativeReview = this.reviews.negativeReviewsPercent;
          this.recentsRecords = res.data.recent.products;
          this.syncRecentLeads();
          this.productOverviewRecords = this.normalizeProductOverview(
            res.data.recent.products || [],
          );

          this._stateService.setFeature(1);
          this._stateService.setTotalLead(res.data.analytics.leads.total);
          localStorage.setItem(
            'leadStatuses',
            JSON.stringify(res.data.features.leadStatuses),
          );
        }

        const plan = JSON.parse(localStorage.getItem('features') || '{}');
        this.myplan = plan.subscription.planCode;
        this.myrole = localStorage.getItem('role') ?? '';
        if (this.myplan != 'free' || this.myrole === 'SUPERADMIN') {
        } else {
          setTimeout(() => {
            this.openDialog();
          }, 3000);
        }
      });
  }

  getDashboardProfileAnalytics() {
    this.isDashboardProfileAnalyticsLoading = true;

    const params = new URLSearchParams();
    params.set('period', '7d');

    const role = localStorage.getItem('role');
    const companyId = localStorage.getItem('companyId');

    if (role === 'SUPERADMIN' && companyId) {
      params.set('companyId', companyId);
    }

    this._httpService
      .get(`${this.apiUrl}admin/dashboard/profile-analytics?${params.toString()}`)
      .subscribe({
        next: (res: any) => {
          this.dashboardProfileAnalytics = this.normalizeDashboardProfileAnalytics(
            res?.data,
          );
          this.isDashboardProfileAnalyticsLoading = false;
        },
        error: () => {
          this.dashboardProfileAnalytics = {};
          this.isDashboardProfileAnalyticsLoading = false;
        },
      });
  }

  openDialog() {
    const showPopup = localStorage.getItem('isOpenDialog');
    const features = JSON.parse(localStorage.getItem('features') || '{}');
    this._stateService.setFeature(1);
    if (features.subscription.planCode === 'free' && showPopup) {
      const messages = {
        title: 'Unlock More Power for Your Business',
        description:
          'Upgrade your plan to unlock powerful tools that help you manage more leads, automate workflows, and grow your business faster.',
      };
      this._dialogService.openUpgradeDialog(messages);
      localStorage.removeItem('isOpenDialog');
    }
  }

  phoneRecords() {
    const username = localStorage.getItem('userName');
    if (!username) {
      return;
    }
    this.usersService.getMobileRecords(username).subscribe({
      next: (res) => {
        this.recMobile = res.data;
        this.syncMobilePreviewData();
      },
      error: (err) => {
        console.error('API error', err);
      },
    });
  }
  getleadList() {
    this._httpService.get(`${this.apiUrl}admin/leads`).subscribe((res) => {
      if (res.data) {
        this.leadRecords = res.data || [];
        this.isLoading = false;
        this._stateService.setFeature(1);
        this.currentDate = this.getTodayLead(this.leadRecords);
        this.salesOverviewRecords = this.buildSalesOverview(this.leadRecords);
        this.syncRecentLeads();
        this.productOverviewRecords = this.buildProductOverview(
          this.assetsListing,
          this.leadRecords,
          this.productOverviewRecords,
        );
        this._stateService.setTotalLead(this.currentDate.length);
      }
    });
  }

  getTodayLead(data: any) {
    const today = new Date().toLocaleDateString('en-CA');
    const filteredData = data.filter((item: any) => {
      const itemDate = new Date(item.createdAt).toLocaleDateString('en-CA');
      return itemDate === today;
    });

    return filteredData;
  }

  onSharing(data: any) {
    if (data != '' && data != undefined) {
      this.onShare();
    }
  }
  onShare() {
    const records = {
      businessName: this.userName,
      assets: this.assetsListing,
      profile: this.profileRecords,
    };
    this._dialogService.shareDashboard(records);
  }

  profiles() {
    this._httpService.get(`${this.apiUrl}admin/profile`).subscribe((res) => {
      if (res.data) {
        this.profileRecords = res.data;
        this.syncMobilePreviewData();
      } else {
        this.profileRecords = [];
        this.syncMobilePreviewData();
      }
    });
  }

  assetstList() {
    this._httpService.get(`${this.apiUrl}admin/products`).subscribe((res) => {
      if (res) {
        this.assetsListing = res.data;
        this.syncMobilePreviewData();
        this.productOverviewRecords = this.buildProductOverview(
          this.assetsListing,
          this.leadRecords,
          this.productOverviewRecords,
        );
      }
    });
  }

  private syncRecentLeads() {
    const recentLeads = this.recentAnalytics?.leads?.length
      ? this.recentAnalytics.leads
      : [...this.leadRecords]
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          )
          .slice(0, 8);

    this.recentAnalytics = {
      ...(this.recentAnalytics || {}),
      leads: recentLeads,
    };
  }

  private syncMobilePreviewData() {
    const profile: any = this.profileRecords || {};
    const mobile: any = this.recMobile || {};

    this.mobilePreviewData = {
      business: mobile.business || profile.business || {},
      user: mobile.user || profile.user || {},
      products: mobile.products?.length ? mobile.products : this.assetsListing,
      reviews: mobile.reviews || [],
    };
  }

  private buildSalesOverview(leads: any[] = []) {
    const monthKeys = this.getLastMonths(7);
    const statusById = new Map(
      (this.leadStatus || []).map((status: any) => [
        String(status.id),
        String(status.name || '').toLowerCase(),
      ]),
    );
    const rows = monthKeys.map((month) => ({
      ...month,
      total: 0,
      converted: 0,
      lost: 0,
    }));
    const rowByKey = new Map(rows.map((row) => [row.key, row]));

    leads.forEach((lead) => {
      const createdAt = lead?.createdAt || lead?.created_at;
      if (!createdAt) return;

      const date = new Date(createdAt);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const row = rowByKey.get(key);
      if (!row) return;

      const rawStatus =
        typeof lead?.status === 'object'
          ? lead.status?.name
          : lead?.status || statusById.get(String(lead?.statusId));
      const status = String(rawStatus || '').toLowerCase();

      row.total += 1;

      if (status.includes('convert') || status.includes('won')) {
        row.converted += 1;
      }

      if (status.includes('lost') || status.includes('not interested')) {
        row.lost += 1;
      }
    });

    return {
      labels: rows.map((row) => row.label),
      datasets: [
        {
          label: 'Total Leads',
          data: rows.map((row) => row.total),
        },
        {
          label: 'Converted',
          data: rows.map((row) => row.converted),
        },
        {
          label: 'Lost',
          data: rows.map((row) => row.lost),
        },
      ],
    };
  }

  private buildProductOverview(
    products: any[] = [],
    leads: any[] = [],
    fallback: any[] = [],
  ): any[] {
    if (!products.length) {
      return this.normalizeProductOverview(fallback);
    }

    const leadCounts = leads.reduce((map: Record<string, number>, lead: any) => {
      const productId =
        lead?.assetId ||
        lead?.productId ||
        lead?.asset?.id ||
        lead?.product?.id;

      if (productId) {
        map[String(productId)] = (map[String(productId)] || 0) + 1;
      }

      return map;
    }, {});

    return products
      .map((product) => ({
        ...product,
        shortName: product.shortName || product.name || product.title || `Product #${product.id}`,
        leadCount:
          leadCounts[String(product.id)] ??
          Number(product.leadCount || product.leadsCount || product.totalLeads || 0),
      }))
      .filter((product) => Number(product.leadCount || 0) > 0)
      .slice(0, 8);
  }

  private normalizeProductOverview(products: any[] = []): any[] {
    return products
      .map((product) => ({
        ...product,
        shortName: product.shortName || product.name || product.title || 'Product',
        leadCount: Number(
          product.leadCount || product.leadsCount || product.totalLeads || product.total || 0,
        ),
      }))
      .slice(0, 8);
  }

  private getLastMonths(count: number) {
    const formatter = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      year: 'numeric',
    });
    const now = new Date();

    return Array.from({ length: count }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (count - 1 - index), 1);

      return {
        key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
        label: formatter.format(date),
      };
    });
  }

  customFields() {
   
    this.store
      .select(selectCustomFields)
      .pipe(take(1))
      .subscribe((data) => {
        if (!data || data.length === 0) {
          this.store.dispatch(loadCustomFields());
        }
      });
  }
}
