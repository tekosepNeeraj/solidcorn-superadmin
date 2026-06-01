import { Directive, HostListener, Optional, Self } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appNoSpace]',
  standalone: true
})
export class NoSpaceDirective {

  constructor(@Optional() @Self() private ngControl: NgControl) {}

  @HostListener('keydown.space', ['$event'])
  onSpace(event: KeyboardEvent) {
    event.preventDefault();
  }

  @HostListener('input', ['$event'])
  onInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const cleaned = input.value.replace(/\s+/g, '');

    if (cleaned !== input.value) {
      input.value = cleaned;

      if (this.ngControl?.control) {
        this.ngControl.control.setValue(cleaned, { emitEvent: false });
      }
    }
  }
}