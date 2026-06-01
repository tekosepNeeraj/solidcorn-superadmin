import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-confirmation',
  standalone: true,
  imports: [MatDialogModule,MatIconModule],
  templateUrl: './confirmation.component.html',
  styleUrl: './confirmation.component.css'
})
export class ConfirmationComponent {

  constructor(public dialogRef:MatDialogRef<ConfirmationComponent>, @Inject(MAT_DIALOG_DATA) public data:{type:number,title:string,message:string}){

  }
  cancel(){
    this.dialogRef.close(false);
  }
  delete(){
    this.dialogRef.close(true)
  }

}
