import {
  Directive,
  ElementRef,
  HostListener,
  Input,
  OnInit,
  OnChanges,
  SimpleChanges
} from '@angular/core';

interface LeadStatus {
  id: number;
  title: string;
  color?: string; // optional safe
}

@Directive({
  selector: '[appStatuscolorlead]',
  standalone: true
})
export class StatuscolorleadDirective implements OnInit, OnChanges {

  @Input() statusList: LeadStatus[] = [];

  constructor(private el: ElementRef<HTMLSelectElement>) {}

  ngOnInit(): void {
    this.applyColor();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['statusList']) {
      setTimeout(() => this.applyColor());
    }
  }

  @HostListener('change')
  onChange(): void {
    this.applyColor();
  }

private applyColor(): void {

  const selectEl = this.el.nativeElement;
  const selectedId = Number(selectEl.value);

  if (!selectedId || !this.statusList?.length) {
    this.resetStyle();
    return;
  }

  const status = this.statusList.find(s => s.id === selectedId);

  if (!status || !status.color) {
    this.resetStyle();
    return;
  }

  const color = status.color;

  selectEl.style.color = color;
  selectEl.style.border = `2px solid ${color}`;
  selectEl.style.backgroundColor = this.hexToRgba(color, 0.08);
  selectEl.style.fontWeight = '600';
}

  private resetStyle() {
    const selectEl = this.el.nativeElement;
    selectEl.style.color = '';
    selectEl.style.border = '';
    selectEl.style.backgroundColor = '';
  }

  private hexToRgba(hex: string, alpha: number): string {

    if (!hex) return '';

    const cleanHex = hex.replace('#', '');

    if (cleanHex.length !== 6) return '';

    const r = parseInt(cleanHex.substring(0, 2), 16);
    const g = parseInt(cleanHex.substring(2, 4), 16);
    const b = parseInt(cleanHex.substring(4, 6), 16);

    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  private isValidHex(hex: string): boolean {
    return /^#([0-9A-F]{6})$/i.test(hex);
  }

  private generateRandomColor(): string {
    return '#' + Math.floor(Math.random() * 16777215)
      .toString(16)
      .padStart(6, '0');
  }
}
