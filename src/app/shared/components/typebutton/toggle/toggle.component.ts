import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-toggle',
  standalone: true,
  imports: [   FormsModule,],
  templateUrl: './toggle.component.html',
  styleUrl: './toggle.component.css'
})
export class ToggleComponent {

  @Input() isActive:boolean=false;
  @Input() featureId:number=0;

  @Output() onChangeStatus=new EventEmitter<{}>();

  toggleStatus(isActive:boolean,pid:number) {  
    this.onChangeStatus.emit({status:isActive,id:pid});
  }


}
