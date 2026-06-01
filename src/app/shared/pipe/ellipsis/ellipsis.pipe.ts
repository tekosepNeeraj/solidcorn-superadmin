import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'ellipsis',
  standalone: true
})
export class EllipsisPipe implements PipeTransform {

  transform(value: string | null | undefined ,limit:number=50,completeWords:boolean=false,ellipsis:string='...'): string {
    if (!value) return '';

    let text = value.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ');

    if (value.length <= limit) {
      return text;
    }
    let trimed = text.substring(0, limit);

    if (completeWords) {
      trimed = trimed.substring(0, trimed.lastIndexOf(' '));
    }

    console.log();

    return trimed + ellipsis;
  }

}
