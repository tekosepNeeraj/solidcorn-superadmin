import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  ViewEncapsulation,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { HttpService } from '../../core/services/http/http.service';
import { UsersService } from '../../core/services/users/users.service';
import { environment } from '../../../environments/environment';
import html2canvas from 'html2canvas';

export type PostType = 'showcase' | 'offer' | 'review' | 'brand';
export type Platform = 'Instagram' | 'Facebook' | 'LinkedIn' | 'WhatsApp';
export type CardPattern = 'minimal' | 'dark' | 'brand' | 'wood' | 'modern';
type ShareTarget = 'whatsapp' | 'facebook' | 'linkedin' | 'twitter' | 'instagram';

interface BusinessImage {
  productId: number | string;
  productName: string;
  url: string;
}

interface PlatformPreset {
  value: Platform;
  label: string;
  icon: string;
  width: number;
  height: number;
  hint: string;
}

interface ColorPreset {
  label: string;
  primary: string;
  secondary: string;
  accent: string;
}

@Component({
  selector: 'app-ai-post',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './ai-post.component.html',
  styleUrls: ['./ai-post.component.css'],
  encapsulation: ViewEncapsulation.None,
})
export class AiPostComponent implements OnInit {
  @ViewChild('cardPreview') cardPreview!: ElementRef<HTMLDivElement>;

  postType: PostType = 'showcase';
  platform: Platform = 'Instagram';
  cardPattern: CardPattern = 'brand';
  includeEmojis = true;
  includeHashtags = true;
  primaryColor = '#219ebc';
  secondaryColor = '#176f85';
  accentColor = '#f59e0b';

  isLoading = false;
  isDownloading = false;
  isSharing = false;
  cardHtml: SafeHtml = '';
  copied = false;
  shareMessage = '';
  previewZoom = 1;

  data: any = {};
  postData: any = {};
  businessImages: BusinessImage[] = [];
  selectedProductIds: Array<number | string> = [];
  private generationCount = 0;
  private readonly imageBaseUrl = environment.ImageBaseUrl;

  readonly postTypes: { value: PostType; label: string; icon: string }[] = [
    { value: 'showcase', label: 'Product Spotlight', icon: '✦' },
    { value: 'offer', label: 'Limited Offer', icon: '%' },
    { value: 'review', label: 'Customer Proof', icon: '★' },
    { value: 'brand', label: 'Brand Trust', icon: '◎' },
  ];

  readonly platforms: PlatformPreset[] = [
    {
      value: 'Instagram',
      label: 'Instagram',
      icon: '📸',
      width: 1080,
      height: 1080,
      hint: 'Square post',
    },
    {
      value: 'Facebook',
      label: 'Facebook',
      icon: '📘',
      width: 1200,
      height: 630,
      hint: 'Feed post',
    },
    {
      value: 'LinkedIn',
      label: 'LinkedIn',
      icon: '💼',
      width: 1200,
      height: 627,
      hint: 'Feed image',
    },
    {
      value: 'WhatsApp',
      label: 'WhatsApp',
      icon: '🟢',
      width: 1080,
      height: 1920,
      hint: 'Status',
    },
  ];

  readonly cardPatterns: { value: CardPattern; label: string; mood: string }[] = [
    { value: 'brand', label: 'Signature', mood: 'Bold brand' },
    { value: 'dark', label: 'Noir Luxe', mood: 'High contrast' },
    { value: 'modern', label: 'Showroom', mood: 'Sharp catalog' },
    { value: 'minimal', label: 'Editorial', mood: 'Clean premium' },
    { value: 'wood', label: 'Heritage', mood: 'Warm craft' },
  ];

  readonly colorPresets: ColorPreset[] = [
    {
      label: 'SolidCorn',
      primary: '#219ebc',
      secondary: '#176f85',
      accent: '#f59e0b',
    },
    {
      label: 'Fresh',
      primary: '#219ebc',
      secondary: '#0f766e',
      accent: '#84cc16',
    },
    {
      label: 'Premium',
      primary: '#219ebc',
      secondary: '#155e75',
      accent: '#f59e0b',
    },
    {
      label: 'Bold',
      primary: '#219ebc',
      secondary: '#1e3a8a',
      accent: '#ef4444',
    },
  ];

  constructor(
    private sanitizer: DomSanitizer,
    private _httpService: HttpService,
    private usersService: UsersService,
  ) {}

  ngOnInit(): void {
    this.getRecords();
  }

  // ── API ───────────────────────────────────────────────────────────────────

  getRecords(): void {
    const username = localStorage.getItem('userName');
    if (!username) return;
    this.usersService.getMobileRecords(username).subscribe({
      next: (res: any) => {
        this.data = res.data;
        this.businessImages = this.collectBusinessImages(this.data?.products || []);
        this.selectDefaultProducts();
      },
      error: (err: any) => { console.error('API error', err); },
    });
  }

  // ── Helpers ───────────────────────────────────────────────────────────────

  fmt(n: number): string {
    return '₹' + Math.round(n).toLocaleString('en-IN');
  }

  disc(mrp: string, price: string): number {
    return Math.round((1 - +price / +mrp) * 100);
  }

  e(emoji: string): string {
    return this.includeEmojis ? emoji + ' ' : '';
  }

  ht(_tags: string): string {
    return '';
  }

  private makeHashTag(value: string | undefined): string {
    const tag = String(value || '').replace(/[^a-zA-Z0-9]/g, '');
    return tag ? `#${tag}` : '';
  }

  get selectedPlatform(): PlatformPreset {
    return (
      this.platforms.find((platform) => platform.value === this.platform) ||
      this.platforms[0]
    );
  }

  get platformClass(): string {
    return `platform-${this.platform.toLowerCase()}`;
  }

  get platformSizeLabel(): string {
    const preset = this.selectedPlatform;
    return `${preset.width} x ${preset.height}px`;
  }

  get previewZoomLabel(): string {
    return `${Math.round(this.previewZoom * 100)}%`;
  }

  zoomPreview(delta: number): void {
    this.previewZoom = Math.min(1.5, Math.max(0.6, +(this.previewZoom + delta).toFixed(2)));
  }

  resetPreviewZoom(): void {
    this.previewZoom = 1;
  }

  get creativeDirection(): string {
    const typeMap: Record<PostType, string> = {
      showcase: 'AI will highlight product benefits, price cues, and the strongest image.',
      offer: 'AI will write a direct sales post with saving, urgency, and contact action.',
      review: 'AI will turn customer proof into a trust-building social post.',
      brand: 'AI will create a brand recall post from profile, ratings, city, and catalog.',
    };

    return typeMap[this.postType];
  }

  get themeStyle(): Record<string, string> {
    return {
      '--post-primary': this.primaryColor || '#219ebc',
      '--post-secondary': this.secondaryColor || '#176f85',
      '--post-accent': this.accentColor || '#f59e0b',
      '--post-primary-rgb': this.hexToRgb(this.primaryColor || '#219ebc'),
      '--post-secondary-rgb': this.hexToRgb(this.secondaryColor || '#176f85'),
      '--post-accent-rgb': this.hexToRgb(this.accentColor || '#f59e0b'),
    };
  }

  selectColorPreset(preset: ColorPreset): void {
    this.primaryColor = preset.primary;
    this.secondaryColor = preset.secondary;
    this.accentColor = preset.accent;
    this.shareMessage = '';
  }

  private hexToRgb(hex: string): string {
    const normalized = hex.replace('#', '').trim();
    const fullHex = normalized.length === 3
      ? normalized.split('').map((char) => char + char).join('')
      : normalized.padEnd(6, '0').slice(0, 6);
    const value = Number.parseInt(fullHex, 16);

    if (Number.isNaN(value)) return '33, 158, 188';

    return [
      (value >> 16) & 255,
      (value >> 8) & 255,
      value & 255,
    ].join(', ');
  }

  get selectedProductNames(): string {
    const names = this.selectedProducts.map((product) => product.name);
    return names.length ? names.join(', ') : 'Auto selected products';
  }

  get selectedProducts(): any[] {
    const products = this.data?.products || [];

    return products.filter((product: any) =>
      this.selectedProductIds.includes(product.id),
    );
  }

  get productSelectionLabel(): string {
    const count = this.selectedProductIds.length;
    return count ? `${count} selected` : 'Auto select';
  }

  private selectDefaultProducts() {
    const products = this.data?.products || [];
    this.selectedProductIds = products.slice(0, 4).map((product: any) => product.id);
  }

  toggleProduct(product: any) {
    if (!product?.id) return;

    if (this.selectedProductIds.includes(product.id)) {
      this.selectedProductIds = this.selectedProductIds.filter(
        (id) => id !== product.id,
      );
      return;
    }

    this.selectedProductIds = [...this.selectedProductIds, product.id].slice(-4);
  }

  selectAllProducts() {
    this.selectedProductIds = (this.data?.products || [])
      .slice(0, 4)
      .map((product: any) => product.id);
  }

  private getImageUrl(image: any): string {
    if (!image) return '';

    return this.normalizeImageUrl(
      image.imageUrl ||
      image.url ||
      image.src ||
      image.thumbnail ||
      image.path ||
      '',
    );
  }

  private normalizeImageUrl(url: string): string {
    const value = String(url || '').trim();
    if (!value) return '';
    if (/^(data:|blob:|https?:\/\/)/i.test(value)) return value;
    if (value.startsWith('//')) return `${window.location.protocol}${value}`;
    if (value.startsWith('/')) return `${this.imageBaseUrl}${value}`;

    return `${this.imageBaseUrl}/${value}`;
  }

  private text(value: any, fallback = ''): string {
    return String(value || fallback).trim();
  }

  private money(value: any): string {
    const numericValue = Number(value || 0);
    return numericValue ? this.fmt(numericValue) : '';
  }

  private businessName(): string {
    return this.text(this.data?.business?.name, 'Our Business');
  }

  private brandLogoUrl(): string {
    return this.text(
      this.normalizeImageUrl(
        this.data?.business?.logo ||
        this.data?.business?.logoUrl ||
        this.data?.business?.profileImage ||
        this.data?.user?.logo ||
        this.data?.user?.profileImage,
      ),
    );
  }

  private brandMarkHtml(mode: 'light' | 'dark' = 'light'): string {
    const logo = this.brandLogoUrl();
    const business = this.businessName();
    const initial = business.charAt(0).toUpperCase() || 'S';

    if (logo) {
      return `
        <div class="brand-mark brand-mark--${mode}">
          <img src="${logo}" alt="${business} logo">
        </div>`;
    }

    return `
      <div class="brand-mark brand-mark--${mode} brand-mark--initial">
        ${initial}
      </div>`;
  }

  private businessCity(): string {
    return this.text(this.data?.business?.location?.city);
  }

  private businessState(): string {
    return this.text(this.data?.business?.location?.state);
  }

  private businessPhone(): string {
    return this.text(
      this.data?.business?.contact?.whatsapp || this.data?.business?.contact?.phone,
    );
  }

  private categoryLabel(): string {
    const products = this.selectedPostProducts();
    const category = products
      .map((product: any) =>
        this.text(product?.category?.name || product?.categoryName || product?.type),
      )
      .find(Boolean);

    return category || 'Product';
  }

  private collectionLabel(): string {
    return `${this.categoryLabel()} Collection`;
  }

  private brandAgeLabel(): string {
    const createdAt = this.data?.business?.createdAt || this.data?.user?.createdAt;
    const year = createdAt ? new Date(createdAt).getFullYear() : 0;

    return year > 2000 ? `Since ${year}` : 'Trusted Brand';
  }

  private profileUrl(): string {
    const username = this.text(
      this.data?.business?.username ||
      this.data?.user?.username ||
      localStorage.getItem('userName'),
    );
    const publicBaseUrl = String(environment.frontWebUrl || window.location.origin)
      .replace(/\/+$/, '');

    return username ? `${publicBaseUrl}/${username}` : publicBaseUrl;
  }

  private selectedPostProducts(): any[] {
    const products = this.postData?.products?.length
      ? this.postData.products
      : this.selectedProducts.length
        ? this.selectedProducts
        : this.data?.products || [];

    return products.slice(0, 4);
  }

  private strongestProduct(): any {
    const products = this.selectedPostProducts();
    return products[0] || {};
  }

  private reviewProof(): any {
    const reviews = this.data?.reviews || [];
    return reviews[0] || {};
  }

  private buildAiCaption(): string {
    const business = this.businessName();
    const city = [this.businessCity(), this.businessState()].filter(Boolean).join(', ');
    const phone = this.businessPhone();
    const product = this.strongestProduct();
    const productName = this.text(product?.name, 'featured product');
    const price = this.money(product?.price);
    const mrp = this.money(product?.mrp);
    const saving = product?.mrp && product?.price ? `${this.disc(product.mrp, product.price)}% off` : '';
    const shortDescription = this.text(this.data?.business?.shortDescription);
    const rating = this.data?.stats?.averageRating;
    const totalReviews = this.data?.stats?.totalReviews;
    const review = this.reviewProof();
    const emoji = (value: string) => this.includeEmojis ? `${value} ` : '';

    const linesByType: Record<PostType, string[]> = {
      showcase: [
        `${emoji('✨')}${productName} from ${business}`,
        shortDescription || `A strong pick for customers in ${city || 'your area'}.`,
        [price && `Now at ${price}`, mrp && `MRP ${mrp}`, saving].filter(Boolean).join(' · '),
        `${emoji('📩')}Message us to check availability and details.`,
      ],
      offer: [
        `${emoji('🔥')}Limited offer on ${productName}`,
        [price && `Deal price: ${price}`, mrp && `Original: ${mrp}`, saving].filter(Boolean).join(' · '),
        `${emoji('✅')}Best for customers who want quality with a smart price.`,
        `${emoji('📲')}Contact ${phone || business} today.`,
      ],
      review: [
        `${emoji('⭐')}Customer proof from ${business}`,
        review?.comment ? `"${this.text(review.comment)}"` : `${rating || '5'} star experience trusted by local customers.`,
        review?.visitorName ? `- ${this.text(review.visitorName)}` : `${totalReviews || 0}+ reviews and growing.`,
        `${emoji('📍')}${city || 'Visit our profile'} for more details.`,
      ],
      brand: [
        `${emoji('🏆')}${business}`,
        shortDescription || `Trusted local business with a growing product catalog.`,
        [rating && `${rating} rating`, totalReviews && `${totalReviews}+ reviews`, city].filter(Boolean).join(' · '),
        `${emoji('📞')}${phone ? `Call or WhatsApp: ${phone}` : 'Message us for more details.'}`,
      ],
    };

    const caption = [
      linesByType[this.postType].filter(Boolean).join('\n'),
      this.includeHashtags ? this.captionHashtags() : '',
      `\n${this.profileUrl()}`,
    ].filter(Boolean).join('\n');

    return caption.trim();
  }

  private captionHashtags(): string {
    const products = this.selectedPostProducts();
    const productTags = products
      .slice(0, 2)
      .map((product: any) => this.makeHashTag(product?.name))
      .filter(Boolean);
    const dynamicTags = [
      this.makeHashTag(this.businessName()),
      this.makeHashTag(this.businessCity()),
      ...productTags,
      '#LocalBusiness',
      '#QualityProducts',
    ].filter(Boolean);

    return Array.from(new Set(dynamicTags)).slice(0, 7).join(' ');
  }

  getProductImages(product: any): string[] {
    const imageSources = [
      product?.thumbnail,
      product?.imageUrl,
      product?.coverImage,
      ...(product?.images || []).map((image: any) => this.getImageUrl(image)),
    ];

    return Array.from(new Set(imageSources.filter(Boolean).map((url) => this.normalizeImageUrl(url))));
  }

  private collectBusinessImages(products: any[] = []): BusinessImage[] {
    return products.flatMap((product: any) =>
      this.getProductImages(product).map((url) => ({
        productId: product.id,
        productName: product.name,
        url,
      })),
    );
  }

  private rotateItems<T>(items: T[], offset: number): T[] {
    if (!items.length) return [];

    const safeOffset = offset % items.length;
    return [...items.slice(safeOffset), ...items.slice(0, safeOffset)];
  }

  private preparePostData() {
    const selectedProducts = this.selectedProducts;
    const products = selectedProducts.length
      ? selectedProducts
      : (this.data?.products || []);

    if (!products.length) {
      this.postData = this.data;
      return;
    }

    const rotatedProducts = this.rotateItems(products, this.generationCount);
    const rotatedImages = this.rotateItems(
      this.businessImages,
      this.generationCount,
    );
    const usedImages = new Set<string>();

    const preparedProducts = rotatedProducts.map((product: any, index: number) => {
      const ownImages = this.rotateItems(
        this.getProductImages(product),
        this.generationCount + index,
      );
      const ownImage = ownImages.find((url) => !usedImages.has(url));
      const anyImage = rotatedImages.find((image) => !usedImages.has(image.url));
      const selectedImage = ownImage || anyImage?.url || product.thumbnail || '';

      if (selectedImage) {
        usedImages.add(selectedImage);
      }

      return {
        ...product,
        thumbnail: selectedImage,
      };
    });

    this.postData = {
      ...this.data,
      products: preparedProducts,
    };
  }

  // ── Image → base64 (bypasses CORS for html2canvas on production) ──────────

  private async toBase64(url: string): Promise<string> {
    if (!url || url.startsWith('data:') || url.startsWith('blob:')) return url;

    try {
      const res = await fetch(url, { mode: 'cors', cache: 'no-cache' });
      if (res.ok) {
        const blob = await res.blob();
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload  = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      }
    } catch (_) { /* CORS blocked — fall through to original URL */ }

    return url;
  }

  // ── Card builders (NO crossorigin attr on any <img>) ─────────────────────

  private buildMinimal(): string {
    const d = this.postData || this.data;
    if (!d?.products?.length) return '<div>No Data Available</div>';
    const prods = d.products.slice(0, 3);
    const main  = prods[0];

    if (this.postType === 'review') {
      const rv = d.reviews[0];
      return `
        <div class="card-minimal">
          <div class="cm-hero">
            <img src="${main.thumbnail}" alt="${main.name}">
            <div class="cm-badge">
              <span class="cm-badge-pill">${this.e('💬')}CUSTOMER REVIEW</span>
              <span class="cm-rating">⭐ ${d.stats.averageRating}</span>
            </div>
          </div>
          <div class="cm-body">
            <div class="cm-eyebrow">${d.business.name} · VERIFIED REVIEW</div>
            <div class="cm-headline">What Our Customers Say</div>
            <div class="cm-review-block">
              <div class="cm-review-stars">${'★'.repeat(rv.rating)}${'☆'.repeat(5 - rv.rating)}</div>
              <div class="cm-review-text">"${rv.comment}"</div>
              <div class="cm-review-author">— ${rv.visitorName.trim()} · ${rv.product.name}</div>
            </div>
          </div>
          <div class="cm-foot">
            <span>${this.e('📞')}<b>${d.business.contact.phone}</b></span>
            <span>${this.e('📍')}${d.business.location.city}, ${d.business.location.state}</span>
          </div>
          ${this.ht('#CustomerReview #QualityProducts #HappyCustomer #LocalBusiness')}
        </div>`;
    }

    if (this.postType === 'brand') {
      return `
        <div class="card-minimal">
          <div class="cm-hero">
            <img src="${main.thumbnail}" alt="${main.name}">
            <div class="cm-badge">
              <span class="cm-badge-pill">${this.e('🏠')}OUR STORY</span>
              <span class="cm-rating">⭐ ${d.stats.averageRating}</span>
            </div>
          </div>
          <div class="cm-body">
            <div class="cm-eyebrow">${d.business.name} · ${this.brandAgeLabel().toUpperCase()}</div>
            <div class="cm-headline">Your Vision,<br>Our Craft</div>
            <div class="cm-brand-stats">
              <div class="cm-stat"><span class="cm-stat-val">⭐ ${d.stats.averageRating}</span><span class="cm-stat-lbl">Rating</span></div>
              <div class="cm-stat"><span class="cm-stat-val">${d.stats.totalReviews}+</span><span class="cm-stat-lbl">Reviews</span></div>
              <div class="cm-stat"><span class="cm-stat-val">${d.products.length}+</span><span class="cm-stat-lbl">Products</span></div>
            </div>
            <div class="cm-brand-desc">${d.business.shortDescription}</div>
          </div>
          <div class="cm-foot">
            <span>${this.e('📞')}<b>${d.business.contact.phone}</b></span>
            <span>${this.e('📍')}${d.business.location.city}, ${d.business.location.state}</span>
          </div>
          ${this.ht('#BrandStory #TrustedBusiness #LocalBusiness #QualityProducts')}
        </div>`;
    }

    const headline = this.postType === 'offer'
      ? 'Unbeatable Offers<br>Today Only'
      : 'Crafted for Living,<br>Built to Last';

    return `
      <div class="card-minimal">
        <div class="cm-hero">
          <img src="${main.thumbnail}" alt="${main.name}">
          <div class="cm-badge">
            <span class="cm-badge-pill">${this.e('✦')}${this.postType === 'offer' ? 'HOT DEALS' : 'EXQUISITE COLLECTION'}</span>
            <span class="cm-rating">⭐ ${d.stats.averageRating}</span>
          </div>
        </div>
        <div class="cm-body">
          <div class="cm-eyebrow">${d.business.name} · ${this.collectionLabel().toUpperCase()}</div>
          <div class="cm-headline">${headline}</div>
          <div class="cm-products">
            ${prods.map((p: any) => `
              <div class="cm-prow">
                <span class="cm-pname">${p.name}</span>
                <span class="cm-prices">
                  <span class="cm-mrp">${this.fmt(+p.mrp)}</span>
                  <span class="cm-price">${this.fmt(+p.price)}</span>
                  <span class="cm-disc">${this.disc(p.mrp, p.price)}% off</span>
                </span>
              </div>`).join('')}
          </div>
        </div>
        <div class="cm-foot">
          <span>${this.e('📞')}<b>${d.business.contact.phone}</b></span>
          <span>${this.e('📍')}${d.business.location.city}, ${d.business.location.state}</span>
        </div>
        ${this.ht('#ProductDesign #PremiumQuality #LocalBusiness #NewCollection')}
      </div>`;
  }

  private buildDark(): string {
    const d     = this.postData || this.data;
    const prods = d.products.slice(0, 3);
    const main  = prods[0];

    if (this.postType === 'review') {
      const rv = d.reviews[0];
      return `
        <div class="card-dark">
          <div class="cd-accent"></div>
          <div class="cd-hero">
            <img src="${main.thumbnail}" alt="${main.name}">
            <div class="cd-overlay"></div>
            <div class="cd-badge">5 ★ REVIEW</div>
          </div>
          <div class="cd-body">
            <div class="cd-eyebrow">${d.business.name} ${this.e('✦')} VERIFIED CUSTOMER</div>
            <div class="cd-headline">Customer Love</div>
            <div class="cd-divider"></div>
            <div class="cd-review-block">
              <div class="cd-review-quote">"${rv.comment}"</div>
              <div class="cd-review-author">— ${rv.visitorName.trim()}</div>
              <div class="cd-review-product">${rv.product.name}</div>
            </div>
          </div>
          <div class="cd-foot">
            <span>${this.e('📞')}${d.business.contact.phone}</span>
            <span>${this.e('📍')}${d.business.location.city}, ${d.business.location.state}</span>
          </div>
          ${this.ht('#CustomerReview #PremiumQuality #TrustedBusiness #LocalBusiness')}
        </div>`;
    }

    if (this.postType === 'brand') {
      return `
        <div class="card-dark">
          <div class="cd-accent"></div>
          <div class="cd-hero">
            <img src="${main.thumbnail}" alt="${main.name}">
            <div class="cd-overlay"></div>
            <div class="cd-badge">OUR STORY</div>
          </div>
          <div class="cd-body">
            <div class="cd-eyebrow">${d.business.name} ${this.e('✦')} ${this.brandAgeLabel().toUpperCase()}</div>
            <div class="cd-headline">Sophisticated<br>Living</div>
            <div class="cd-divider"></div>
            <div class="cd-brand-stats">
              <div class="cd-bstat"><span class="cd-bval">⭐ ${d.stats.averageRating}</span><span class="cd-blbl">Rating</span></div>
              <div class="cd-bstat"><span class="cd-bval">${d.stats.totalReviews}+</span><span class="cd-blbl">Reviews</span></div>
              <div class="cd-bstat"><span class="cd-bval">${d.products.length}+</span><span class="cd-blbl">Products</span></div>
            </div>
          </div>
          <div class="cd-foot">
            <span>${this.e('📞')}${d.business.contact.phone}</span>
            <span>${this.e('📍')}${d.business.location.city}, ${d.business.location.state}</span>
          </div>
          ${this.ht('#PremiumBrand #BrandStory #TrustedBusiness #QualityProducts')}
        </div>`;
    }

    return `
      <div class="card-dark">
        <div class="cd-accent"></div>
        <div class="cd-hero">
          <img src="${main.thumbnail}" alt="${main.name}">
          <div class="cd-overlay"></div>
          <div class="cd-badge">${this.postType === 'offer' ? 'HOT DEALS' : 'ELITE EDITION'}</div>
        </div>
        <div class="cd-body">
          <div class="cd-eyebrow">${d.business.name} ${this.e('✦')} PREMIUM COLLECTION</div>
          <div class="cd-headline">Sophisticated<br>Living</div>
          <div class="cd-divider"></div>
          ${prods.map((p: any) => `
            <div class="cd-prow">
              <span class="cd-pname">${this.e('▪')}${p.name}</span>
              <span class="cd-pright">
                <span class="cd-mrp">${this.fmt(+p.mrp)}</span>
                <span class="cd-price">${this.fmt(+p.price)}</span>
              </span>
            </div>`).join('')}
        </div>
        <div class="cd-foot">
          <span>${this.e('📞')}${d.business.contact.phone}</span>
          <span>${this.e('📍')}${d.business.location.city}, ${d.business.location.state}</span>
        </div>
        ${this.ht('#PremiumQuality #FeaturedProducts #BestDeals #LocalBusiness')}
      </div>`;
  }

  private buildBrand(): string {
    const d     = this.postData || this.data;
    const prods = d.products.slice(0, 4);
    const featuredProducts = prods.slice(0, 2);
    const main  = prods[0];

    if (this.postType === 'review') {
      const rv = d.reviews[0];
      return `
        <div class="card-brand">
          ${this.brandMarkHtml('dark')}
          <div class="cb-pattern"></div>
          <div class="cb-hero">
            <img src="${main.thumbnail}" alt="${main.name}">
            <div class="cb-hero-overlay"></div>
            <div class="cb-hero-content">
              <div class="cb-hero-eye">Verified Customer Review</div>
              <div class="cb-hero-title">${d.business.name}</div>
            </div>
          </div>
          <div class="cb-body">
            <div class="cb-review-block">
              <div class="cb-review-stars">${'★'.repeat(rv.rating)}${'☆'.repeat(5 - rv.rating)}</div>
              <div class="cb-review-text">"${rv.comment}"</div>
              <div class="cb-review-author">— ${rv.visitorName.trim()} · ${rv.product.name}</div>
            </div>
          </div>
          <div class="cb-foot">
            <span>${this.e('📍')}${d.business.location.city}, ${d.business.location.state}</span>
            <span class="cb-phone">${this.e('📞')}${d.business.contact.phone}</span>
          </div>
          ${this.ht('#CustomerReview #TrustedBusiness #LocalBusiness #QualityProducts')}
        </div>`;
    }

    if (this.postType === 'brand') {
      return `
        <div class="card-brand">
          ${this.brandMarkHtml('dark')}
          <div class="cb-pattern"></div>
          <div class="cb-hero">
            <img src="${main.thumbnail}" alt="${main.name}">
            <div class="cb-hero-overlay"></div>
            <div class="cb-hero-content">
              <div class="cb-hero-eye">Premium ${this.categoryLabel()} · ${this.brandAgeLabel()}</div>
              <div class="cb-hero-title">${d.business.name}</div>
            </div>
          </div>
          <div class="cb-body">
            <div class="cb-sub">"${d.business.shortDescription}"</div>
            <div class="cb-brand-stats">
              <div class="cb-bstat"><div class="cb-bval">⭐ ${d.stats.averageRating}</div><div class="cb-blbl">Rating</div></div>
              <div class="cb-bstat"><div class="cb-bval">${d.stats.totalReviews}+</div><div class="cb-blbl">Reviews</div></div>
              <div class="cb-bstat"><div class="cb-bval">${d.products.length}+</div><div class="cb-blbl">Products</div></div>
            </div>
          </div>
          <div class="cb-foot">
            <span>${this.e('📍')}${d.business.location.city}, ${d.business.location.state}</span>
            <span class="cb-phone">${this.e('📞')}${d.business.contact.phone}</span>
          </div>
          ${this.ht('#BrandTrust #PremiumQuality #LocalBusiness #CustomerFirst')}
        </div>`;
    }

    return `
      <div class="card-brand">
        ${this.brandMarkHtml('dark')}
        <div class="cb-pattern"></div>
        <div class="cb-hero">
          <img src="${main.thumbnail}" alt="${main.name}">
          <div class="cb-hero-overlay"></div>
          <div class="cb-hero-content">
            <div class="cb-hero-eye">${this.postType === 'offer' ? 'Exclusive Deals Today' : `Premium ${this.collectionLabel()}`}</div>
            <div class="cb-hero-title">${d.business.name}</div>
          </div>
        </div>
          <div class="cb-body">
            <div class="cb-sub">"${d.business.shortDescription}"</div>
            <div class="cb-grid">
            ${featuredProducts.map((p: any) => `
              <div class="cb-card">
                <img class="cb-cimage" src="${p.thumbnail}" alt="${p.name}">
                <div class="cb-cname">${p.name}</div>
                <div class="cb-cprice">${this.fmt(+p.price)}</div>
                <span class="cb-cdisc">${this.disc(p.mrp, p.price)}% OFF</span>
              </div>`).join('')}
          </div>
        </div>
        <div class="cb-foot">
          <span>${this.e('📍')}${d.business.location.city}, ${d.business.location.state}</span>
          <span class="cb-phone">${this.e('📞')}${d.business.contact.phone}</span>
        </div>
        ${this.ht('#NewCollection #BestDeals #LocalBusiness #PremiumQuality')}
      </div>`;
  }

  private buildWood(): string {
    const d     = this.postData || this.data;
    const prods = d.products.slice(0, 3);
    const main  = prods[0];

    if (this.postType === 'review') {
      const rv = d.reviews[0];
      return `
        <div class="card-wood">
          <div class="cw-top">
            ${this.brandMarkHtml('dark')}
            <div class="cw-top-eye">${this.brandAgeLabel()}</div>
            <div class="cw-top-title">${d.business.name}</div>
          </div>
          <div class="cw-ornament">— ✦ ✦ ✦ —</div>
          <div class="cw-frame">
            <img src="${main.thumbnail}" alt="${main.name}">
          </div>
          <div class="cw-body">
            <div class="cw-sec">${this.e('💬')}Customer Voice</div>
            <div class="cw-review-stars">${'★'.repeat(rv.rating)}${'☆'.repeat(5 - rv.rating)}</div>
            <div class="cw-review-text">"${rv.comment}"</div>
            <div class="cw-review-author">— ${rv.visitorName.trim()} · ${rv.product.name}</div>
          </div>
          <div class="cw-foot">
            <div class="cw-contact">${this.e('📞')} ${d.business.contact.phone}</div>
            <div class="cw-addr">${this.e('📍')} ${d.business.location.address}</div>
          </div>
          ${this.ht('#CustomerReview #BrandTrust #QualityProducts #LocalBusiness')}
        </div>`;
    }

    if (this.postType === 'brand') {
      return `
        <div class="card-wood">
          <div class="cw-top">
            ${this.brandMarkHtml('dark')}
            <div class="cw-top-eye">${this.brandAgeLabel()}</div>
            <div class="cw-top-title">${d.business.name}</div>
          </div>
          <div class="cw-ornament">— ✦ ✦ ✦ —</div>
          <div class="cw-frame">
            <img src="${main.thumbnail}" alt="${main.name}">
          </div>
          <div class="cw-body">
            <div class="cw-sec">${this.e('🏠')}Our Heritage</div>
            <div class="cw-brand-desc">"${d.business.shortDescription}"</div>
            <div class="cw-brand-stats">
              <div class="cw-bstat"><span class="cw-bval">⭐ ${d.stats.averageRating}</span><span class="cw-blbl">Rating</span></div>
              <div class="cw-bstat"><span class="cw-bval">${d.stats.totalReviews}+</span><span class="cw-blbl">Reviews</span></div>
              <div class="cw-bstat"><span class="cw-bval">${d.products.length}+</span><span class="cw-blbl">Products</span></div>
            </div>
          </div>
          <div class="cw-foot">
            <div class="cw-contact">${this.e('📞')} ${d.business.contact.phone}</div>
            <div class="cw-addr">${this.e('📍')} ${d.business.location.address}</div>
          </div>
          ${this.ht('#BrandStory #TrustedBusiness #QualityProducts #LocalBusiness')}
        </div>`;
    }

    return `
      <div class="card-wood">
        <div class="cw-top">
          ${this.brandMarkHtml('dark')}
          <div class="cw-top-eye">${this.brandAgeLabel()}</div>
          <div class="cw-top-title">${d.business.name}</div>
        </div>
        <div class="cw-ornament">— ✦ ✦ ✦ —</div>
        <div class="cw-frame">
          <img src="${main.thumbnail}" alt="${main.name}">
        </div>
        <div class="cw-body">
          <div class="cw-sec">${this.e('🪵')}${this.postType === 'offer' ? 'Special Offers' : 'Our Collection'}</div>
          ${prods.map((p: any) => `
            <div class="cw-prow">
              <span class="cw-pname">${p.name}</span>
              <span class="cw-pright">
                <span class="cw-mrp">${this.fmt(+p.mrp)}</span>
                <span class="cw-price">${this.fmt(+p.price)}</span>
              </span>
            </div>`).join('')}
        </div>
        <div class="cw-foot">
          <div class="cw-contact">${this.e('📞')} ${d.business.contact.phone}</div>
          <div class="cw-addr">${this.e('📍')} ${d.business.location.address}</div>
        </div>
        ${this.ht('#FeaturedProducts #BestDeals #QualityProducts #LocalBusiness')}
      </div>`;
  }

  private buildModern(): string {
    const d    = this.postData || this.data;
    const prods = d.products;
    const featuredProducts = this.platform === 'WhatsApp'
      ? prods.slice(0, 2)
      : prods.slice(0, 4);
    const img1  = prods[0]?.thumbnail || '';
    const img2  = prods[1]?.thumbnail || prods[0]?.thumbnail || '';

    if (this.postType === 'review') {
      const reviews = d.reviews.slice(0, 3);
      return `
        <div class="card-modern">
          <div class="cmg-imgs">
            <img src="${img1}" alt="img1">
            <img src="${img2}" alt="img2">
          </div>
          <div class="cmg-header">
            <span class="cmg-brand">${this.brandMarkHtml('dark')}${d.business.name}</span>
            <span class="cmg-rbadge">⭐ ${d.stats.averageRating} (${d.stats.totalReviews})</span>
          </div>
          <div class="cmg-body">
            <div class="cmg-sec">${this.e('💬')}What Customers Say</div>
            ${reviews.map((rv: any) => `
              <div class="cmg-review-item">
                <div class="cmg-review-top">
                  <span class="cmg-reviewer">${rv.visitorName.trim()}</span>
                  <span class="cmg-rstars">${'★'.repeat(rv.rating)}</span>
                </div>
                <div class="cmg-rtext">"${rv.comment}"</div>
              </div>`).join('')}
            <div class="cmg-strip">
              <span class="cmg-wa">
                <span class="cmg-waico">W</span>
                Order: ${d.business.contact.whatsapp}
              </span>
              <span class="cmg-city">${this.e('📍')}${d.business.location.city}</span>
            </div>
          </div>
          ${this.ht('#CustomerReview #ModernBusiness #QualityProducts #LocalBusiness')}
        </div>`;
    }

    if (this.postType === 'brand') {
      return `
        <div class="card-modern">
          <div class="cmg-imgs">
            <img src="${img1}" alt="img1">
            <img src="${img2}" alt="img2">
          </div>
          <div class="cmg-header">
            <span class="cmg-brand">${this.brandMarkHtml('dark')}${d.business.name}</span>
            <span class="cmg-rbadge">⭐ ${d.stats.averageRating} (${d.stats.totalReviews})</span>
          </div>
          <div class="cmg-body">
            <div class="cmg-sec">${this.e('🏠')}Our Brand Story</div>
            <div class="cmg-brand-desc">${d.business.shortDescription}</div>
            <div class="cmg-brand-stats">
              <div class="cmg-bstat cmg-bstat--purple"><div class="cmg-bval">⭐ ${d.stats.averageRating}</div><div class="cmg-blbl">Rating</div></div>
              <div class="cmg-bstat cmg-bstat--teal"><div class="cmg-bval">${d.stats.totalReviews}+</div><div class="cmg-blbl">Reviews</div></div>
              <div class="cmg-bstat cmg-bstat--green"><div class="cmg-bval">${d.products.length}+</div><div class="cmg-blbl">Products</div></div>
            </div>
            <div class="cmg-strip">
              <span class="cmg-wa">
                <span class="cmg-waico">W</span>
                Order: ${d.business.contact.whatsapp}
              </span>
              <span class="cmg-city">${this.e('📍')}${d.business.location.city}</span>
            </div>
          </div>
          ${this.ht('#BrandStory #ModernBusiness #QualityProducts #LocalBusiness')}
        </div>`;
    }

    return `
      <div class="card-modern">
        <div class="cmg-imgs">
          <img src="${img1}" alt="img1">
          <img src="${img2}" alt="img2">
        </div>
        <div class="cmg-header">
          <span class="cmg-brand">${this.brandMarkHtml('dark')}${d.business.name}</span>
          <span class="cmg-rbadge">⭐ ${d.stats.averageRating} (${d.stats.totalReviews})</span>
        </div>
        <div class="cmg-body">
          <div class="cmg-sec">${this.e('🔥')}${this.postType === 'offer' ? 'Hot Deals — Limited Time' : 'Featured Products'}</div>
          <div class="cmg-grid">
            ${featuredProducts.map((p: any) => `
              <div class="cmg-item">
                <div class="cmg-iname">${p.name}</div>
                <div class="cmg-iprices">
                  <span class="cmg-imrp">${this.fmt(+p.mrp)}</span>
                  <span class="cmg-iprice">${this.fmt(+p.price)}</span>
                  <span class="cmg-idisc">-${this.disc(p.mrp, p.price)}%</span>
                </div>
              </div>`).join('')}
          </div>
          <div class="cmg-strip">
            <span class="cmg-wa">
              <span class="cmg-waico">W</span>
              Order: ${d.business.contact.whatsapp}
            </span>
            <span class="cmg-city">${this.e('📍')}${d.business.location.city}</span>
          </div>
        </div>
        ${this.ht('#WhatsAppOrder #FeaturedProducts #BestDeals #LocalBusiness')}
      </div>`;
  }

  buildCard(): string {
    const builders: Record<CardPattern, () => string> = {
      minimal: () => this.buildMinimal(),
      dark:    () => this.buildDark(),
      brand:   () => this.buildBrand(),
      wood:    () => this.buildWood(),
      modern:  () => this.buildModern(),
    };
    return builders[this.cardPattern]();
  }

  generatePost(): void {
    if (this.isLoading) return;
    if (!this.data?.products?.length) {
      alert('Profile data not loaded yet. Please wait.');
      return;
    }
    this.isLoading = true;
    this.cardHtml  = '';
    setTimeout(() => {
      this.preparePostData();
      const html    = this.buildCard();
      this.cardHtml = this.sanitizer.bypassSecurityTrustHtml(html);
      this.shareMessage = '';
      this.generationCount += 1;
      this.isLoading = false;
    }, 600);
  }

  private async copyToClipboard(text: string): Promise<void> {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    textarea.remove();
  }

  copyText(): void {
    const caption = this.buildAiCaption();
    this.copyToClipboard(caption).then(() => {
      this.copied = true;
      this.shareMessage = 'AI caption copied. Use it with your downloaded post image.';
      setTimeout(() => (this.copied = false), 2000);
    });
  }

  // ── Shared canvas capture (base64 images → bypasses CORS) ────────────────

  private async captureCanvas(scale: number): Promise<HTMLCanvasElement> {
    const el   = this.cardPreview.nativeElement;
    const imgs = Array.from(el.querySelectorAll('img')) as HTMLImageElement[];

    const origSrcs: string[] = [];
    for (const img of imgs) {
      origSrcs.push(img.src);
      const b64 = await this.toBase64(img.src);
      img.crossOrigin = 'anonymous';
      img.src = b64;
    }

    try {
      await this.waitForImages(imgs);

      return await html2canvas(el, {
        scale,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#ffffff',
        logging: false,
        imageTimeout: 30000,
      });
    } finally {
      imgs.forEach((img, i) => (img.src = origSrcs[i]));
    }
  }

  private waitForImages(images: HTMLImageElement[]): Promise<void> {
    const waits = images.map((img) => {
      if (!img.src || (img.complete && img.naturalWidth > 0)) {
        return Promise.resolve();
      }

      return new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
      });
    });

    return Promise.all(waits).then(() => undefined);
  }

  private resizeCanvas(source: HTMLCanvasElement): HTMLCanvasElement {
    const preset = this.selectedPlatform;
    const output = document.createElement('canvas');
    output.width = preset.width;
    output.height = preset.height;

    const ctx = output.getContext('2d');
    if (!ctx) return source;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, output.width, output.height);

    const scale = Math.min(
      output.width / source.width,
      output.height / source.height,
    );
    const width = source.width * scale;
    const height = source.height * scale;
    const x = (output.width - width) / 2;
    const y = (output.height - height) / 2;

    ctx.drawImage(source, x, y, width, height);

    return output;
  }

  private shareText(): string {
    return this.buildAiCaption();
  }

  private async openPlatformShareFallback(target?: ShareTarget) {
    const profileUrl = this.profileUrl();
    const caption = this.shareText();
    const text = encodeURIComponent(caption);
    const url = encodeURIComponent(profileUrl);

    await this.copyToClipboard(caption);

    if (target === 'whatsapp') {
      window.open(`https://wa.me/?text=${text}%20${url}`, '_blank');
      this.shareMessage = 'Image downloaded, caption copied, and WhatsApp opened.';
      return;
    }

    if (target === 'facebook') {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
      this.shareMessage = 'Image downloaded, caption copied, and Facebook opened.';
      return;
    }

    if (target === 'linkedin') {
      window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, '_blank');
      this.shareMessage = 'Image downloaded, caption copied, and LinkedIn opened.';
      return;
    }

    if (target === 'twitter') {
      window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
      this.shareMessage = 'Image downloaded, caption copied, and X opened.';
      return;
    }

    if (target === 'instagram') {
      this.shareMessage = 'Image downloaded and caption copied. Open Instagram and upload the image.';
      return;
    }

    this.shareMessage = 'Image downloaded and caption copied. Share it anywhere from your device.';
  }

  private fileName(): string {
    return `${this.businessName()}-${this.platform}-${this.postType}.png`
      .replace(/[^a-z0-9.-]+/gi, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase();
  }

  private async capturePostBlob(scale = 2): Promise<Blob> {
    const canvas = this.resizeCanvas(await this.captureCanvas(scale));
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png', 1),
    );

    if (!blob) throw new Error('Generated image could not be prepared');

    return blob;
  }

  private downloadBlob(blob: Blob, fileName = this.fileName()): void {
    const link = document.createElement('a');
    link.download = fileName;
    link.href = URL.createObjectURL(blob);
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  async downloadCard(): Promise<void> {
    if (!this.cardPreview?.nativeElement) return;
    this.isDownloading = true;
    try {
      this.downloadBlob(await this.capturePostBlob(3));
      this.shareMessage = 'Generated image downloaded.';
    } catch (err) {
      console.error('Download failed:', err);
      alert('Download failed. Please try again.');
    } finally {
      this.isDownloading = false;
    }
  }

  async sharePost(target?: ShareTarget): Promise<void> {
    if (!this.cardPreview?.nativeElement) return;
    this.isSharing = true;
    this.shareMessage = '';
    try {
      const blob = await this.capturePostBlob(2);
      const file = new File([blob], this.fileName(), { type: 'image/png' });
      const caption = this.shareText();

      await this.copyToClipboard(caption);

      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `${this.businessName()} - ${this.postType}`,
          text: caption,
        });
        this.shareMessage = target
          ? 'Shared generated image and caption.'
          : 'Share sheet opened with generated image and caption.';
        return;
      }

      if (navigator.share) {
        if (target) {
          this.downloadBlob(blob);
          await this.openPlatformShareFallback(target);
          return;
        }

        this.downloadBlob(blob);
        await navigator.share({
          title: this.businessName(),
          text: caption,
          url: this.profileUrl(),
        });
        this.shareMessage = 'Image downloaded, caption copied, and share sheet opened.';
        return;
      }

      this.downloadBlob(blob);
      await this.openPlatformShareFallback(target);
    } catch (err) {
      console.error('Share failed:', err);
      await this.openPlatformShareFallback(target);
    } finally {
      this.isSharing = false;
    }
  }
}
