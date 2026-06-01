import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { Router } from '@angular/router';
import { environment } from '../../../../../environments/environment';
import { StarhtmlPipe } from '../../../../shared/pipe/star/starhtml.pipe';

@Component({
  selector: 'app-mobileview',
  standalone: true,
  imports: [StarhtmlPipe],
  templateUrl: './mobileview.component.html',
  styleUrl: './mobileview.component.css',
})
export class MobileviewComponent implements OnChanges {
  @Input() mobdata: any;
  @Output() onShare = new EventEmitter<any>();
  business: any;
  productListing: any = [];
  reviews: any = [];
  users: any = [];
  imageBaseUrl: string = environment.ImageBaseUrl;

  constructor(private _router: Router) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes['mobdata'] && changes['mobdata'].currentValue) {
      this.business = this.mobdata.business || this.mobdata.profile?.business || {};
      this.productListing = this.normalizeProducts(
        this.mobdata.products || this.mobdata.assets || [],
      );
      this.reviews = (this.mobdata.reviews || []).slice(0, 4);
      this.users = this.mobdata.user || this.mobdata.profile?.user || {};
    }
  }

  private normalizeProducts(products: any[]): any[] {
    return (products || []).slice(0, 6).map((product) => ({
      ...product,
      name: product.name || product.title || 'Product',
      thumbnail:
        product.thumbnail ||
        product.imageUrl ||
        product.coverImage ||
        product.images?.[0]?.imageUrl ||
        product.images?.[0]?.url ||
        'assets/img/banner.png',
      reviewCount: Number(product.reviewCount || product.reviewsCount || 0),
      price: product.price,
    }));
  }

  sharing() {
    this.onShare.emit(1);
  }

  Onclick() {
    this._router.navigate(['/account/profile']);
  }
}
