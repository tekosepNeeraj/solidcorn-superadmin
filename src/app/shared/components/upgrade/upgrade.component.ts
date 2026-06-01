import { Component, NgZone } from '@angular/core';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { trigger, transition, style, animate } from '@angular/animations';
import { HttpService } from '../../../core/services/http/http.service';
import { environment } from '../../../../environments/environment';
import { MessageService } from 'primeng/api';
import { StateService } from '../../../core/services/state/state.service';
import { OpendialogService } from '../../services/dialog/opendialog.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-upgrade',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './upgrade.component.html',
  styleUrl: './upgrade.component.css',
  animations: [
    trigger('popupAnimation', [
      transition(':enter', [
        style({
          opacity: 0,
          transform: 'scale(0.8) translateY(-30px)',
        }),
        animate(
          '300ms ease-out',
          style({
            opacity: 1,
            transform: 'scale(1) translateY(0)',
          }),
        ),
      ]),
      transition(':leave', [
        animate(
          '200ms ease-in',
          style({
            opacity: 0,
            transform: 'scale(0.8) translateY(-30px)',
          }),
        ),
      ]),
    ]),
  ],
})
export class UpgradeComponent {
  // selectedPlan: 'free' | 'growth' | 'business' = 'growth';
  readonly paymentId = environment.paymentId;
  readonly secretKey = environment.secretKey;
  selectedPlan: string = '';
  selectedAmount: number = 0;
  title!: string;
  message!: string;
  current?: number;
  limit?: number;
  feature?: string;
  description?: string;
  welcomeName: string = '';
  mailId: string = '';
  userId: number = 0;
  selectedCurrency: string = 'INR';
  readonly apiUrl: string = environment.apiUrl;
  myActivePlan: string = 'free';
  isPlan: string = 'free';
  endPlanDate: string = '';
  buttonDisabled: boolean = false;
  months: number = 0;
  plans: any = {
    free: {
      name: 'customize',
      baseAmount: 0,
      amount: 0,
      discountAmount: 0,
      currency: 'INR',
    },
    growth: {
      name: 'growth',
      baseAmount: 799,
      amount: 799,
      discountAmount: 0,
      currency: 'INR',
    },
    business: {
      name: 'business',
      baseAmount: 1999,
      amount: 1999,
      discountAmount: 0,
      currency: 'INR',
    },
  };

  constructor(
    public ref: DynamicDialogRef,
    public config: DynamicDialogConfig,
    private _httpService: HttpService,
    private _messageService: MessageService,
    private _stateService: StateService,
    private _dialogService: OpendialogService,
    private _ngZone: NgZone,
  ) {}

  ngOnInit() {
    this.welcomeName = localStorage.getItem('welcomeName') || '';
    this.mailId = localStorage.getItem('email') || '';
    this.userId = Number(localStorage.getItem('idUser') || 0);
    const plan = JSON.parse(localStorage.getItem('features') || '{}');
    this.isPlan = plan.subscription?.planCode;
    this.endPlanDate = plan.subscription?.endDate;

    if (this.isPlan != '') {
      this.setSelectedPlan(this.isPlan);
    }
    const data = this.config.data;
    this.title = this.config.data?.title || 'Upgrade Required';
    this.message = data?.message || '';
    this.description = data?.description;
    this.current = data?.current;
    this.limit = data?.limit;
    this.feature = data?.feature;
  }

  setSelectedPlan(plan: string) {
    if (plan === 'customize') {
      this.buttonDisabled = true;
    }else{
      this.buttonDisabled = false;
    }
    this.selectedPlan = plan;
    this.selectedAmount = this.plans[plan].amount;
    this.selectedCurrency = this.plans[plan].currency;
    this.myActivePlan = this.plans[plan].name;
  }

  closeDialog() {
    this.ref.close('Dialog closed with success!');
  }
  proceed() {
    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0];

    if (this.myActivePlan != this.isPlan && formattedDate <= this.endPlanDate) {
      this.ref.close({
        selectedPlan: this.selectedPlan,
      });

      if (this.selectedAmount > 0) {
        this.createOrder(this.selectedAmount);
      } else {
        console.log('Free plan selected');
      }
    } else if (this.endPlanDate == null) {
      this.ref.close({
        selectedPlan: this.selectedPlan,
      });

      if (this.selectedAmount > 0) {
        this.createOrder(this.selectedAmount);
      } else {
        console.log('Free plan selected');
      }
    } else {
      this.showSuccessToaster(
        'You have Already Upgraded this plan, you can continue with Business Plan',
      );
    }
  }

  onChangeOption(months: string) {
    const m = +months;
    this.months = Number(months);
    const discountMap: any = {
      12: 0.45,
      24: 0.50,
      48: 0.55,
    };

    const discount = discountMap[m] || 0;

    this.calculatePlan(this.plans.growth, m, discount);
    this.calculatePlan(this.plans.business, m, discount);
  }

  calculatePlan(plan: any, months: number, discount: number) {
    const total = plan.baseAmount * months;  
    plan.amount = total /months ;
    plan.discountAmount = discount > 0 ? total * (1 - discount)/months : 0;
  }
  resetPlans() {
    Object.keys(this.plans).forEach((key) => {
      const plan = this.plans[key];
      plan.amount = plan.baseAmount;
      plan.discountAmount = 0;
    });
  }

  async openCheckout(order: any) {
    const loaded = await this.loadRazorpayScript();
    if (!loaded) {
      alert('Razorpay SDK failed to load');
      return;
    }
    const options = {
      key: this.paymentId,
      amount: order.amount,
      currency: order.currency,
      name: 'Solidcorn ' + this.selectedPlan,
      description: 'Subscription Payment',
      order_id: order.id,

      handler: (response: any) => {
        rzp.close();
        this.verifyPayment({
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_order_id: response.razorpay_order_id,
          razorpay_signature: response.razorpay_signature,
          userId: this.userId,
        });
      },
      prefill: {
        name: this.welcomeName,
        email: this.mailId,
      },
      theme: {
        color: '#3399cc',
      },
    };
    const rzp = new (window as any).Razorpay(options);
    rzp.open();
  }

  loadRazorpayScript(): Promise<boolean> {
    return new Promise((resolve) => {
      if ((window as any).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => {
        resolve(true);
      };
      script.onerror = () => {
        resolve(false);
      };
      document.body.appendChild(script);
    });
  }

  createOrder(amount: number) {
    this._httpService
      .post(`${this.apiUrl}payments/create-order`, {
        amount: amount,
        userId: this.userId,
        planCode: this.selectedPlan,
        currency: this.selectedCurrency,
        months: this.months,
      })
      .subscribe((res: any) => {
        if (res != '') {
          const order = {
            id: res.orderId,
            amount: res.amount,
            currency: res.currency,
          };
          this.openCheckout(order);
        }
      });
  }

  verifyPayment(payment: any) {
    this._httpService
      .post(`${this.apiUrl}payments/verify`, payment)
      .subscribe((res: any) => {
        if (res.status === 'success') {
          const data = {
            planName: this.myActivePlan,
            heading: '🎉 Congratulations!',
            subHeading: `You have successfully subscribed to the ${this.selectedAmount} Plan`,
            message: `Your plan is now active. Explore all the features and enjoy a seamless experience.`,
          };

          this._ngZone.run(() => {
            setTimeout(() => {
              this._dialogService.afterPaymentSuccess(data);
            }, 300);
          });
          this._stateService.refreshOnpayment$.next(1);
        } else {
          this.showErrorToaster('Payment Failed');
        }
      });
  }

  showSuccessToaster(message: string) {
    this._messageService.add({
      severity: 'success',
      summary: 'Success',
      detail: message,
    });
  }

  showErrorToaster(message: string) {
    this._messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: message,
    });
  }
}
