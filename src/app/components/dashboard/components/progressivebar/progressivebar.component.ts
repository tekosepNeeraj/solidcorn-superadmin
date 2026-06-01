import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-progressivebar',
  standalone: true,
  imports: [],
  templateUrl: './progressivebar.component.html',
  styleUrl: './progressivebar.component.css'
})
export class ProgressivebarComponent {
  @Input() reviewTitle:string='';
  @Input() rvs:number=0;

}
