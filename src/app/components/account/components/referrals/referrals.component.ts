import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ProgressivebarComponent } from '../../../dashboard/components/progressivebar/progressivebar.component';
import { HttpService } from '../../../../core/services/http/http.service';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-referrals',
  standalone: true,
  imports: [CommonModule, ProgressivebarComponent],
  templateUrl: './referrals.component.html',
  styleUrl: './referrals.component.css',
})
export class ReferralsComponent {
  loading: boolean = true;
  stats = {
    clicks: 22,
    referrals: 1,
    pending: 25,
    earned: 0,
    paid: 0,
  };
  referralStack: any = [];
  referralLink: string = '';
  activities: any = [];
  isCopied: boolean = true;
  readonly apiUrl: string = environment.apiUrl;

  constructor(private _httpService: HttpService) {}
  ngOnInit() {
    this.getReferrals();
  }

  getReferrals() {
    this._httpService
      .get(`${this.apiUrl}admin/referral/dashboard`)
      .subscribe((res: any) => {
        this.referralStack = res.stats;
        this.referralLink = res.referralLink;
        this.activities = res.activities;
      });
  }
  copyLink() {
    this.isCopied = false;
    navigator.clipboard.writeText(this.referralLink);
    setTimeout(() => {
      this.isCopied = true;
    }, 2000);
  }
}
