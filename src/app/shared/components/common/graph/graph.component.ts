import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectorRef, Component, inject, Input, PLATFORM_ID } from '@angular/core';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { ChartModule } from 'primeng/chart';

@Component({
  selector: 'app-graph',
  standalone: true,
  imports: [ChartModule],
  templateUrl: './graph.component.html',
  styleUrl: './graph.component.css',
})
export class GraphComponent {
  @Input() chartType: 'line' | 'bar' | 'pie' | 'doughnut' = 'line';

  @Input() records: any;

  data: any;
  options: any;
  platformId = inject(PLATFORM_ID);
  ref: DynamicDialogRef | undefined;

  constructor(private cd: ChangeDetectorRef) {}

  ngOnInit() {
    this.typeChatDisplay(this.chartType);
  }
  ngOnChanges() {
    this.typeChatDisplay(this.chartType);
  }

  typeChatDisplay(data: string) {
    switch (data) {
      case 'line':
        this.initLineChart();
        break;

      case 'bar':
        this.initBarChart();
        break;

      case 'pie':
        this.initPieChart();
        break;

      case 'doughnut':
        this.initdoughnutChart(this.records);
        break;

      default:
        this.initLineChart();
    }
  }

  initPieChart(): void {
    if (isPlatformBrowser(this.platformId)) {
      const documentStyle = getComputedStyle(document.documentElement);

      const textColor =
        documentStyle.getPropertyValue('--p-text-color') || '#111827';

      this.data = {
        labels: ['A', 'B', 'C'],
        datasets: [
          {
            data: [540, 325, 702],

            backgroundColor: [
              documentStyle.getPropertyValue('--p-cyan-500') || '#06b6d4',
              documentStyle.getPropertyValue('--p-orange-500') || '#f97316',
              documentStyle.getPropertyValue('--p-gray-500') || '#6b7280',
            ],

            hoverBackgroundColor: [
              documentStyle.getPropertyValue('--p-cyan-400') || '#22d3ee',
              documentStyle.getPropertyValue('--p-orange-400') || '#fb923c',
              documentStyle.getPropertyValue('--p-gray-400') || '#9ca3af',
            ],
          },
        ],
      };

      this.options = {
        maintainAspectRatio: false,
        aspectRatio: 0.9,
        plugins: {
          legend: {
            labels: {
              usePointStyle: true,
              color: textColor,
            },
          },
        },
      };

      this.cd.markForCheck();
    }
  }

  initLineChart(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const documentStyle = getComputedStyle(document.documentElement);

    /* =======================
       TEXT & GRID COLORS
    ======================== */
    const textColor =
      documentStyle.getPropertyValue('--p-text-color') || '#111827';

    const textColorSecondary =
      documentStyle.getPropertyValue('--p-text-muted-color') || '#6b7280';

    const surfaceBorder =
      documentStyle.getPropertyValue('--p-content-border-color') || '#e5e7eb';

    const colors = ['#219ebc', '#10B981', '#ef4444', '#6b7280', '#8b5cf6'];
    const chartRecords = this.normalizeCartesianRecords();

    /* =======================
       CHART DATA
    ======================== */
    this.data = {
      labels: chartRecords.labels,
      datasets: chartRecords.datasets.map((dataset, index) => {
        const color = colors[index % colors.length];

        return {
          label: dataset?.label || 'Metric',
          data: dataset?.data || [],
          tension: 0.4,
          fill: index === 0,
          borderDash: index === 2 ? [6, 6] : [],
          borderColor: color,
          borderWidth: 3,
          backgroundColor: index === 0 ? 'rgba(33,158,188,0.14)' : color,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: color,
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
        };
      }),
    };

    /* =======================
       CHART OPTIONS
    ======================== */
    this.options = {
      maintainAspectRatio: false,
      aspectRatio: 0.9,

      plugins: {
        legend: {
          position: 'top',
          labels: {
            color: textColor,
            usePointStyle: true,
            boxWidth: 12,
            padding: 16,
          },
        },
      },

      scales: {
        x: {
          ticks: {
            color: textColorSecondary,
          },
          grid: {
            color: surfaceBorder,
          },
        },
        y: {
          ticks: {
            color: textColorSecondary,
          },
          grid: {
            color: surfaceBorder,
          },
        },
      },
    };

    this.cd.markForCheck();
  }

  // initdoughnutChart() {
  //   if (isPlatformBrowser(this.platformId)) {
  //     const documentStyle = getComputedStyle(document.documentElement);

  //     const textColor =
  //       documentStyle.getPropertyValue('--p-text-color') || '#111827';

  //     this.data = {
  //       labels: ['A', 'B', 'C'],
  //       datasets: [
  //         {
  //           data: [300, 50, 100],

  //           backgroundColor: [
  //             documentStyle.getPropertyValue('--p-cyan-500') || '#06b6d4',
  //             documentStyle.getPropertyValue('--p-orange-500') || '#f97316',
  //             documentStyle.getPropertyValue('--p-gray-500') || '#6b7280',
  //           ],

  //           hoverBackgroundColor: [
  //             documentStyle.getPropertyValue('--p-cyan-400') || '#22d3ee',
  //             documentStyle.getPropertyValue('--p-orange-400') || '#fb923c',
  //             documentStyle.getPropertyValue('--p-gray-400') || '#9ca3af',
  //           ],
  //         },
  //       ],
  //     };

  //     this.options = {
  //       maintainAspectRatio: false,
  //       aspectRatio: 0.9,
  //       plugins: {
  //         legend: {
  //           labels: {
  //             color: textColor,
  //           },
  //         },
  //       },
  //     };

  //     this.cd.markForCheck();
  //   }
  // }

  initdoughnutChart(products: any[]) {
    if (isPlatformBrowser(this.platformId)) {
     let lbl: string[] = [];
     let vals: number[] = [];
      const documentStyle = getComputedStyle(document.documentElement);
      const textColor =
        documentStyle.getPropertyValue('--p-text-color') || '#111827';
        if(products && products.length > 0){
            lbl = products.map((p) => p.shortName || p.name || p.title || 'Product');
            vals = products.map((p) => Number(p.leadCount || p.leadsCount || p.totalLeads || p.total || 0),
            );
        }

        if (!vals.some((value) => value > 0)) {
          lbl = ['No product lead data'];
          vals = [1];
        }
    
      this.data = {
        labels: lbl,
        datasets: [
          {
            data: vals,

            backgroundColor: [
              '#219ebc',
              '#176f85',
              documentStyle.getPropertyValue('--p-gray-500') || '#6b7280',
              documentStyle.getPropertyValue('--p-green-500') || '#22c55e',
              documentStyle.getPropertyValue('--p-purple-500') || '#a855f7',
            ],

            hoverBackgroundColor: [
              '#219ebc',
              '#176f85',
              documentStyle.getPropertyValue('--p-gray-400') || '#9ca3af',
              documentStyle.getPropertyValue('--p-green-400') || '#4ade80',
              documentStyle.getPropertyValue('--p-purple-400') || '#c084fc',
            ],
          },
        ],
      };

      this.options = {
        maintainAspectRatio: false,
        aspectRatio: 0.9,
        plugins: {
          legend: {
            labels: {
              color: textColor,
            },
          },
        },
      };

      this.cd.markForCheck();
    }
  }

  initBarChart() {
    if (isPlatformBrowser(this.platformId)) {
      const documentStyle = getComputedStyle(document.documentElement);
      const textColor = documentStyle.getPropertyValue('--p-text-color');
      const textColorSecondary = documentStyle.getPropertyValue(
        '--p-text-muted-color',
      );
      const surfaceBorder = documentStyle.getPropertyValue(
        '--p-content-border-color',
      );

      const chartRecords = this.normalizeCartesianRecords();

      this.data = {
        aspectRatio: 0.9,
        labels: chartRecords.labels,
        datasets: chartRecords.datasets.map((dataset, index) => {
          const colors = ['#219ebc', '#10B981', '#ef4444', '#6b7280', '#8b5cf6'];
          const color = colors[index % colors.length];

          return {
            label: dataset?.label || 'Metric',
            backgroundColor: color,
            borderColor: color,
            data: dataset?.data || [],
          };
        }),
      };

      this.options = {
        maintainAspectRatio: false,
        aspectRatio: 0.9,
        plugins: {
          legend: {
            labels: {
              color: textColor,
            },
          },
        },
        scales: {
          x: {
            ticks: {
              color: 'textColorSecondary',
              font: {
                weight: 500,
              },
            },
            grid: {
              color: surfaceBorder,
              drawBorder: false,
            },
          },
          y: {
            ticks: {
              color: textColorSecondary,
            },
            grid: {
              color: surfaceBorder,
              drawBorder: false,
            },
          },
        },
      };
      this.cd.markForCheck();
    }
  }

  private normalizeCartesianRecords(): { labels: string[]; datasets: any[] } {
    if (this.records?.labels && this.records?.datasets) {
      return {
        labels: this.records.labels,
        datasets: this.records.datasets,
      };
    }

    if (Array.isArray(this.records) && this.records.length) {
      return {
        labels: this.records.map((item) => item.label || item.month || item.name || ''),
        datasets: [
          {
            label: 'Total Leads',
            data: this.records.map((item) => Number(item.total || item.totalLeads || 0)),
          },
          {
            label: 'Converted',
            data: this.records.map((item) => Number(item.converted || 0)),
          },
          {
            label: 'Lost',
            data: this.records.map((item) => Number(item.lost || 0)),
          },
        ],
      };
    }

    const labels = this.getLastMonthLabels(7);

    return {
      labels,
      datasets: [
        { label: 'Total Leads', data: labels.map(() => 0) },
        { label: 'Converted', data: labels.map(() => 0) },
        { label: 'Lost', data: labels.map(() => 0) },
      ],
    };
  }

  private getLastMonthLabels(count: number): string[] {
    const formatter = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      year: 'numeric',
    });
    const now = new Date();

    return Array.from({ length: count }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (count - 1 - index), 1);
      return formatter.format(date);
    });
  }
}
