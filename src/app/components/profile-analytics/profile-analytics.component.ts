import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Component } from '@angular/core';
import { environment } from '../../../environments/environment';
import { GraphComponent } from '../../shared/components/common/graph/graph.component';

@Component({
  selector: 'app-profile-analytics',
  standalone: true,
  imports: [CommonModule, GraphComponent],
  templateUrl: './profile-analytics.component.html',
  styleUrl: './profile-analytics.component.css',
})
export class ProfileAnalyticsComponent {
  readonly analyticsPeriods: Array<'7d' | '30d' | '90d'> = ['7d', '30d', '90d'];

  isProfileAnalyticsLoading = false;
  profileAnalyticsError = '';
  selectedAnalyticsPeriod: '7d' | '30d' | '90d' = '7d';
  profileAnalytics: any = this.emptyProfileAnalytics();
  profileDailyViewsChart: any = this.buildDailyViewsChart([]);

  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.getProfileAnalytics();
  }

  getProfileAnalytics(period: '7d' | '30d' | '90d' = this.selectedAnalyticsPeriod) {
    this.selectedAnalyticsPeriod = period;
    this.isProfileAnalyticsLoading = true;
    this.profileAnalyticsError = '';

    let params = new HttpParams().set('period', period);
    const role = localStorage.getItem('role');
    const companyId = localStorage.getItem('companyId');

    if (role === 'SUPERADMIN' && companyId) {
      params = params.set('companyId', companyId);
    }

    this.http
      .get<any>(`${this.apiUrl}admin/dashboard/profile-analytics`, { params })
      .subscribe({
        next: (res) => {
          this.profileAnalytics = this.normalizeProfileAnalytics(res?.data);
          this.profileDailyViewsChart = this.buildDailyViewsChart(
            this.profileAnalytics.dailyViews,
          );
          this.isProfileAnalyticsLoading = false;
        },
        error: (err) => {
          this.profileAnalytics = this.emptyProfileAnalytics();
          this.profileDailyViewsChart = this.buildDailyViewsChart([]);
          this.profileAnalyticsError =
            err?.error?.message || 'Unable to load profile analytics.';
          this.isProfileAnalyticsLoading = false;
        },
      });
  }

  get analyticsSummaryCards() {
    return [
      {
        title: 'Total Views',
        value: this.profileAnalytics?.totalViews ?? 0,
        icon: 'fa fa-eye',
        tone: 'analytics-tone-blue',
      },
      {
        title: 'Unique Visitors',
        value: this.profileAnalytics?.uniqueVisitors ?? 0,
        icon: 'fa fa-users',
        tone: 'analytics-tone-green',
      },
      {
        title: 'Product Views',
        value: this.profileAnalytics?.totalProductViews ?? 0,
        icon: 'fa fa-shopping-bag',
        tone: 'analytics-tone-amber',
      },
      {
        title: 'Leads',
        value: this.profileAnalytics?.totalLeads ?? 0,
        icon: 'fa fa-address-book',
        tone: 'analytics-tone-red',
      },
      {
        title: 'Clicks',
        value: this.profileAnalytics?.totalClicks ?? 0,
        icon: 'fa fa-mouse-pointer',
        tone: 'analytics-tone-indigo',
      },
    ];
  }

  formatAnalyticsLabel(value: string): string {
    return String(value || 'Unknown')
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }

  getBarPercent(value: number, rows: any[] = []): number {
    const max = rows.reduce(
      (highest, row) => Math.max(highest, Number(row?.count || row?.views || 0)),
      0,
    );

    if (!max) return 0;

    return Math.max(4, Math.round((Number(value || 0) / max) * 100));
  }

  private normalizeProfileAnalytics(data: any) {
    const analytics = data || {};

    return {
      totalViews: Number(analytics.totalViews || 0),
      uniqueVisitors: Number(analytics.uniqueVisitors || 0),
      totalProductViews: Number(analytics.totalProductViews || 0),
      totalLeads: Number(analytics.totalLeads || 0),
      totalClicks: Number(analytics.totalClicks || 0),
      topProducts: Array.isArray(analytics.topProducts) ? analytics.topProducts : [],
      topSources: Array.isArray(analytics.topSources) ? analytics.topSources : [],
      clickBreakdown: Array.isArray(analytics.clickBreakdown)
        ? analytics.clickBreakdown
        : [],
      dailyViews: Array.isArray(analytics.dailyViews) ? analytics.dailyViews : [],
    };
  }

  private emptyProfileAnalytics() {
    return this.normalizeProfileAnalytics({});
  }

  private buildDailyViewsChart(dailyViews: any[] = []) {
    return {
      labels: dailyViews.map((item) => this.formatChartDate(item?.date)),
      datasets: [
        {
          label: 'Profile Views',
          data: dailyViews.map((item) => Number(item?.count || 0)),
        },
      ],
    };
  }

  private formatChartDate(value: string): string {
    if (!value) return '';

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
    }).format(date);
  }
}
