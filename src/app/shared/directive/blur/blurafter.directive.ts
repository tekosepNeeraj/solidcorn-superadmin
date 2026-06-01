import {
  Directive,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  Renderer2,
  SimpleChanges,
} from '@angular/core';

@Directive({
  selector: '[appBlurAfter]',
  standalone: true,
})
export class BlurafterDirective implements OnChanges {
  @Input() appBlurAfter = 0;
  @Input() blurLimit = 10;
  @Input() total = 0;
  @Input() blurEnabled = true;
  @Input() fromWhere=1;
  @Output() viewClick = new EventEmitter<void>();
  private overlayEl?: HTMLElement;
  private overlayRow?: HTMLTableRowElement;

  constructor(
    private renderer: Renderer2,
    private el: ElementRef<HTMLTableRowElement>,
  ) {}

  ngOnChanges(): void {
    if(this.fromWhere>1){
      this.applyBlurReview();
    }else{
          this.applyBlur();
    }

  }

  private applyBlur(): void {
    const row = this.el.nativeElement;

    this.renderer.removeStyle(row, 'filter');
    this.renderer.removeStyle(row, 'pointer-events');

    if (
      this.blurEnabled &&
      this.appBlurAfter !== -1 &&
      this.appBlurAfter > this.blurLimit
    ) {
      this.renderer.setStyle(row, 'filter', 'blur(4px)');
      this.renderer.setStyle(row, 'pointer-events', 'none');
    }
  }

  //   private applyBlur(): void {
  //   const row = this.el.nativeElement;

  //   // Reset styles
  //   this.renderer.removeStyle(row, 'filter');
  //   this.renderer.removeStyle(row, 'pointer-events');

  //   // 👇 VERY IMPORTANT FIX
  //   if (
  //     this.blurEnabled &&
  //     this.appBlurAfter !== -1 &&  // old rows safe
  //     this.appBlurAfter >= this.blurLimit
  //   ) {
  //     this.renderer.setStyle(row, 'filter', 'blur(4px)');
  //     this.renderer.setStyle(row, 'pointer-events', 'none');
  //   }
  // }

private applyBlurReview(): void {
  const row = this.el.nativeElement;

  this.renderer.removeStyle(row, 'filter');
  this.renderer.removeStyle(row, 'pointer-events');

  if (!this.blurEnabled) return;

  const totalRows = this.total;
  const visibleLimit = this.blurLimit;

  // ✅ If total less than limit → No blur
  if (totalRows <= visibleLimit) return;

  const blurStartIndex = totalRows - visibleLimit;

  if (this.appBlurAfter < blurStartIndex) {
    this.renderer.setStyle(row, 'filter', 'blur(4px)');
    this.renderer.setStyle(row, 'pointer-events', 'none');
  }
}



}
