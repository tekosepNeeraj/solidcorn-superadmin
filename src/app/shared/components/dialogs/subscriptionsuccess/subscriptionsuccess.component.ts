import { Component } from '@angular/core';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
  selector: 'app-subscriptionsuccess',
  standalone: true,
  imports: [],
  templateUrl: './subscriptionsuccess.component.html',
  styleUrl: './subscriptionsuccess.component.css'
})
export class SubscriptionsuccessComponent {

    heading: string = '';
    subHeading: string = '';
    message: string = '';
  
    constructor(public ref: DynamicDialogRef,public config: DynamicDialogConfig,){}
  
    ngOnInit(){
      const data = this.config?.data;
      if(data) {
          this.heading = data.heading;
          this.subHeading = data.subHeading;
          this.message = data.message;
        }
    }
  
    closeDialog() {
      this.ref.close();
    }
}
