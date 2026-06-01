import { Injectable } from '@angular/core';
import { MessageService } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { UpgradeComponent } from '../../components/upgrade/upgrade.component';
import { ExportComponent } from '../../components/dialogs/export/export.component';
import { UnauthorizedComponent } from '../../components/unauthorized/unauthorized.component';
import { SendmailComponent } from '../../components/dialogs/sendmail/sendmail.component';
import { SharedashboardComponent } from '../../components/dialogs/sharedashboard/sharedashboard.component';
import { SubscriptionsuccessComponent } from '../../components/dialogs/subscriptionsuccess/subscriptionsuccess.component';

@Injectable({
  providedIn: 'root',
})
export class OpendialogService {
  constructor(
    private dialogService: DialogService,
    private messageService: MessageService,
  ) {}

  openUpgradeDialog(data?: any): DynamicDialogRef {
    const ref = this.dialogService.open(UpgradeComponent, {
      header: 'Upgrade Plan',
      data: data,
      width: '60%',

      closable: true,
      transitionOptions: '400ms ease-out',
    });

    return ref;
  }

  openExportDialog(data?: any): DynamicDialogRef {
    const ref = this.dialogService.open(ExportComponent, {
      header: 'Export Lead',
      width: '55%',
      data,
      closable: true,
      transitionOptions: '400ms ease-out',
    });
    return ref;
  }

  opensendMail(data?: any): DynamicDialogRef {
    const ref = this.dialogService.open(SendmailComponent, {
      header: 'Send Mail',
      width: '55%',
      data,
      closable: true,
      transitionOptions: '400ms ease-out',
    });
    return ref;
  }

  openAuthorizedDialog(data?: any): DynamicDialogRef {
    const ref = this.dialogService.open(UnauthorizedComponent, {
      header: 'Unauthorized User',
      width: '50%',
      data,
      closable: true,
      transitionOptions: '400ms ease-out',
    });
    return ref;
  }

  shareDashboard(data?: any): DynamicDialogRef {
    const ref = this.dialogService.open(SharedashboardComponent, {
      header: '',
      width: '60%',
      data:data,
      closable: true,
      styleClass: 'share-dialog',
    });

    return ref;
  }



    afterPaymentSuccess(data?: any): DynamicDialogRef {
    const ref = this.dialogService.open(SubscriptionsuccessComponent, {
      header: '',
      width: '60%',
      data:data,
      closable: true,
      styleClass: 'afterPayment-success-dialog',
    });

    return ref;
  }
}
