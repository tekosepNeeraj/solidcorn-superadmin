import { Injectable } from '@angular/core';
import { ConfirmationService } from 'primeng/api';

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  constructor(private confirmationService: ConfirmationService) {}



delete<T = void>(
  event: Event,
  options: {
    data?: T;
    header?: string;
    message?: string;
    acceptLabel?: string;
    rejectLabel?: string;
    acceptIcon?: string;
    rejectIcon?: string;
    acceptButtonClass?: string;
    rejectButtonClass?: string;
  } = {},
  onConfirm?: (data?: T) => void
) {
  this.confirmationService.confirm({
    target: event.target as EventTarget,

    header: options.header ?? 'Confirmation',
    message: options.message ?? 'Are you sure you want to continue?',
    icon: 'pi pi-info-circle',

    acceptLabel: options.acceptLabel ?? 'Confirm',
    rejectLabel: options.rejectLabel ?? 'Cancel',

    acceptIcon: options.acceptIcon ?? 'pi pi-check',
    rejectIcon: options.rejectIcon ?? 'pi pi-times',

    acceptButtonStyleClass:
      options.acceptButtonClass ?? 'p-button-danger',
    rejectButtonStyleClass:
      options.rejectButtonClass ?? 'p-button-secondary p-button-outlined',

    accept: () => {
      if (onConfirm) {
        onConfirm(options.data);
      }
    }
  });
}


  // delete(event: Event, onConfirm: () => void) {
  //   this.confirmationService.confirm({
  //     target: event.target as EventTarget,
  //     header: 'Confirmation',
  //     message: 'Are you sure you want to remove this record?',
  //     icon: 'pi pi-info-circle',

  //     acceptLabel: 'Delete',
  //     rejectLabel: 'Cancel',

  //     acceptIcon: 'pi pi-check',
  //     rejectIcon: 'pi pi-times',

  //     acceptButtonStyleClass: 'p-button-danger',
  //     rejectButtonStyleClass: 'p-button-secondary p-button-outlined',

  //     accept: onConfirm
  //   });
  // }
}
