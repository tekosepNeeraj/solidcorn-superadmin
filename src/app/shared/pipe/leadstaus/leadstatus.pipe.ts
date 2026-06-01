import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'leadstatus',
  standalone: true
})
export class LeadstatusPipe implements PipeTransform {

   private map: Record<number, string> = {
    1: 'New',
    2: 'Contacted',
    3: 'Converted',
    4: 'Lost'
  };

   transform(value: number | string): string {
    return this.map[+value] ?? '';
  }

}
