import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Pipe({
  name: 'starhtml',
  standalone: true
})
export class StarhtmlPipe implements PipeTransform {

  constructor(private sanitizer: DomSanitizer) {}

  transform(
    rating: number | string,
    max: number = 5,
    activeColor: string = '#f5c518',
    emptyColor: string = '#ddd'
  ): SafeHtml {

    const value = Number(rating);
    if (!value || value <= 0) return '';

    const fullStars = Math.floor(value);
    const hasHalfStar = value % 1 >= 0.5;
    const emptyStars = max - fullStars - (hasHalfStar ? 1 : 0);

    let html = '';

    // ⭐ FULL STARS
    for (let i = 0; i < fullStars; i++) {
      html += this.fullStar(activeColor);
    }

    // ⭐ HALF STAR (PERFECT 50%)
    if (hasHalfStar) {
      html += this.halfStar(activeColor, emptyColor);
    }

    // ⭐ EMPTY STARS
    for (let i = 0; i < emptyStars; i++) {
      html += this.emptyStar(emptyColor);
    }

    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  private fullStar(color: string): string {
    return `
      <svg width="18" height="18" viewBox="0 0 24 24">
        <path fill="${color}"
          d="M12 2l3 6.9L22 9.8l-5 4.9
             1.3 7.3L12 18.4 5.7 22
             7 14.7 2 9.8l7-0.9z"/>
      </svg>
    `;
  }

  private halfStar(active: string, empty: string): string {
    const id = `half-${Math.random().toString(36).slice(2, 9)}`;

    return `
      <svg width="18" height="18" viewBox="0 0 24 24">
        <defs>
          <linearGradient id="${id}">
            <stop offset="50%" stop-color="${active}" />
            <stop offset="50%" stop-color="${empty}" />
          </linearGradient>
        </defs>
        <path fill="url(#${id})"
          d="M12 2l3 6.9L22 9.8l-5 4.9
             1.3 7.3L12 18.4 5.7 22
             7 14.7 2 9.8l7-0.9z"/>
      </svg>
    `;
  }

  private emptyStar(color: string): string {
    return `
      <svg width="18" height="18" viewBox="0 0 24 24">
        <path fill="${color}"
          d="M12 2l3 6.9L22 9.8l-5 4.9
             1.3 7.3L12 18.4 5.7 22
             7 14.7 2 9.8l7-0.9z"/>
      </svg>
    `;
  }
}
