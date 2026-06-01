import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [],
  templateUrl: './button.component.html',
  styleUrl: './button.component.css'
})
export class ButtonComponent {
  @Input() btnClass: any ;
  @Input() btnType: any ;
  @Input() btnLabel: any;
  @Input() btnDisabled: boolean = false;

  @Output()btnClick=new EventEmitter<Event>

  handleClick(event:Event){
    this.btnClick.emit(event);
  }

  ngOnChanges(){

  }

}
