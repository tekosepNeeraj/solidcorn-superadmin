import { Directive, HostListener, Optional, Self } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appSingleSpace]',
  standalone: true
})
export class SingleSpaceDirective {

  constructor(@Optional() @Self() private ngControl: NgControl) {}

  @HostListener('input', ['$event'])
  onInput(event: Event) {

    const input = event.target as HTMLInputElement;

    const cleaned = input.value
      .replace(/\s{2,}/g, ' ')
      .replace(/^\s+/g, '');

    if (cleaned !== input.value) {
      input.value = cleaned;

      if (this.ngControl?.control) {
        this.ngControl.control.setValue(cleaned, { emitEvent: false });
      }
    }
  }
}