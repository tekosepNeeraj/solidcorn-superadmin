import { Injectable } from '@angular/core';

export type ProfileAnalyticsEventType =
  | 'profile_view'
  | 'products_impression'
  | 'product_view'
  | 'product_interest'
  | 'whatsapp_click'
  | 'phone_click'
  | 'email_click'
  | 'website_click'
  | 'social_click'
  | 'map_click'
  | 'share_click'
  | 'review_click'
  | 'review_submit'
  | 'lead_submit'
  | 'tab_click';

export interface ProfileAnalyticsPayload {
  eventType: ProfileAnalyticsEventType;
  companyId?: number | string | null;
  pageSlug?: string | null;
  source?: string | null;
  referrer?: string | null;
  url?: string | null;
  path?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  productId?: number | string | null;
  productName?: string | null;
  target?: string | null;
  targetUrl?: string | null;
  action?: string | null;
  value?: string | number | boolean | null;
  metadata?: Record<string, unknown>;
}

@Injectable({
  providedIn: 'root',
})
export class PublicAnalyticsService {
  trackProfileEvent(payload: ProfileAnalyticsPayload): void {
    const browserPayload = this.withBrowserDefaults(payload);
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (payload.companyId) {
      headers['x-company-id'] = String(payload.companyId);
    }

    fetch('/public/analytics/track', {
      method: 'POST',
      headers,
      body: JSON.stringify(browserPayload),
    }).catch(() => {});
  }

  private withBrowserDefaults(payload: ProfileAnalyticsPayload) {
    const params =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search)
        : new URLSearchParams();

    return {
      eventType: payload.eventType,
      pageSlug: payload.pageSlug || null,
      source: payload.source || params.get('ref') || params.get('utm_source') || 'direct',
      referrer:
        payload.referrer ||
        (typeof document !== 'undefined' ? document.referrer || null : null),
      url: payload.url || (typeof window !== 'undefined' ? window.location.href : null),
      path:
        payload.path || (typeof window !== 'undefined' ? window.location.pathname : null),
      utmSource: payload.utmSource || params.get('utm_source'),
      utmMedium: payload.utmMedium || params.get('utm_medium'),
      utmCampaign: payload.utmCampaign || params.get('utm_campaign'),
      productId: payload.productId || null,
      productName: payload.productName || null,
      target: payload.target || null,
      targetUrl: payload.targetUrl || null,
      action: payload.action || null,
      value: payload.value || null,
      metadata: payload.metadata || {},
    };
  }
}
