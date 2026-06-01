import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { ActionsComponent } from '../actions/actions.component';

@Component({
  selector: 'app-cards',
  standalone: true,
  imports: [ActionsComponent],
  templateUrl: './cards.component.html',
  styleUrl: './cards.component.css'
})
export class CardsComponent implements OnChanges  {

  @Input() analytics!: any;
  @Input() iconClass:string='';
  @Input() backGroundClass:string='';
  @Input() title:string='';

  userAnalytics: any;
  productAnalytics: any;
  leadAnalytics: any;
  reviewAnalytics: any;

  ngOnChanges(changes: SimpleChanges): void {
  }
}
