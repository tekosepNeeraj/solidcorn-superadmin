import { Directive, HostListener, Input } from '@angular/core';
import { AbstractControl, NgControl } from '@angular/forms';
import { generateSlug } from '../../ulits/slugutils';


@Directive({
  selector: '[appAutoslug]',
  standalone: true
})
export class AutoslugDirective {

  @Input() appAutoslug!: AbstractControl | null;

  constructor(private ngControl: NgControl) {}

  @HostListener('input')
  onInput() {
    if (!this.ngControl.control || !this.appAutoslug) return;

    if (this.appAutoslug.pristine || !this.appAutoslug.value) {
      // this.appAutoslug.setValue(
      //   generateSlug(this.ngControl.control.value || '')
      // );
      this.appAutoslug.setValue(this.ngControl.control.value);
    }
  }
}
