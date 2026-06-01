import { Component, Input, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import html2canvas from 'html2canvas';
import { CommonModule } from '@angular/common';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-sharedashboard',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './sharedashboard.component.html',
  styleUrl: './sharedashboard.component.css',
})
export class SharedashboardComponent implements OnInit {
  businessName: string = '';
  sDescription: string = '';
  businessUrl: string = '';
  profileUrl: string = '';
  assetsImages: any[] = [];
  randomImage: string = '';

  // Single preview variable for the UI
  generatedImage: string = '';

  isGeneratingStory: boolean = false;
  isGeneratingPost: boolean = false;

  price: string = '';
  productName: string = '';
  storyBackground: string = '';
  designVersion: number = 1;
  private readonly imageBaseUrl = environment.ImageBaseUrl;

  storyGradients = [
    'linear-gradient(180deg,#0f2027,#203a43,#2c5364)',
    'linear-gradient(180deg,#42275a,#734b6d)',
    'linear-gradient(180deg,#134E5E,#71B280)',
    'linear-gradient(180deg,#16222A,#3A6073)',
  ];

  constructor(
    private ref: DynamicDialogRef,
    public config: DynamicDialogConfig,
  ) {}

  ngOnInit() {
    const profile = this.config.data.profile;
    this.businessName = profile.business.name;
    this.sDescription = profile.business.shortDescription;
    this.businessUrl = 'https://solidcorn.com/' + this.config.data.businessName;
    this.profileUrl = this.businessUrl;
    this.collectImages(this.config.data.assets);
  }

  collectImages(data: any) {
    this.assetsImages = data.flatMap((ele: any) =>
      ele.images
        .filter((img: any) => img.isPrimary)
        .map((img: any) => ({
          productId: ele.id,
          imageUrl: this.normalizeImageUrl(img.imageUrl),
          price: ele.price,
          name: ele.name,
        })),
    );
  }

  private normalizeImageUrl(url: string): string {
    const value = String(url || '').trim();
    if (!value) return '';
    if (/^(data:|blob:|https?:\/\/)/i.test(value)) return value;
    if (value.startsWith('//')) return `${window.location.protocol}${value}`;
    if (value.startsWith('/')) return `${this.imageBaseUrl}${value}`;

    return `${this.imageBaseUrl}/${value}`;
  }

  prepareTemplate() {
    if (this.assetsImages.length === 0) {
      this.randomImage = '';
      return;
    }
    const random =
      this.assetsImages[Math.floor(Math.random() * this.assetsImages.length)];
    this.randomImage = this.addCacheBuster(random.imageUrl);
    this.price = random.price;
    this.productName = random.name;
    this.storyBackground =
      this.storyGradients[
        Math.floor(Math.random() * this.storyGradients.length)
      ];
      this.designVersion = (this.designVersion % 3) + 1;
  }

  generateStory() {
    this.isGeneratingStory = true;
    this.generatedImage = '';
    this.prepareTemplate();

    setTimeout(() => {
      const element = document.getElementById('storyTemplate');
      if (!element) {
        this.isGeneratingStory = false;
        return;
      }
      this.waitForImages(element).then(() => html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        logging: false,
        imageTimeout: 30000,
      })).then(
        (canvas) => {
          this.generatedImage = canvas.toDataURL('image/png');
          this.isGeneratingStory = false;
        },
      ).catch((err) => {
        console.error('Story render failed:', err);
        this.isGeneratingStory = false;
      });
    }, 300);
  }

  generatePost() {
    this.isGeneratingPost = true;
    this.generatedImage = '';
    this.prepareTemplate();

    setTimeout(() => {
      const element = document.getElementById('postTemplate');
      if (!element) {
        this.isGeneratingPost = false;
        return;
      }
      this.waitForImages(element).then(() => html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        logging: false,
        imageTimeout: 30000,
      })).then(
        (canvas) => {
          this.generatedImage = canvas.toDataURL('image/png');
          this.isGeneratingPost = false;
        },
      ).catch((err) => {
        console.error('Post render failed:', err);
        this.isGeneratingPost = false;
      });
    }, 300);
  }

  private addCacheBuster(url: string): string {
    if (!url || url.startsWith('data:') || url.startsWith('blob:')) return url;

    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}v=${Date.now()}`;
  }

  private waitForImages(element: HTMLElement): Promise<void> {
    const images = Array.from(element.querySelectorAll('img')) as HTMLImageElement[];
    const waits = images.map((img) => {
      img.crossOrigin = 'anonymous';
      if (!img.src || (img.complete && img.naturalWidth > 0)) {
        return Promise.resolve();
      }

      return new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
      });
    });

    return Promise.all(waits).then(() => undefined);
  }

  copyLink() {
    navigator.clipboard.writeText(this.profileUrl);
    alert('Link Copied!');
  }

  shareWhatsApp() {
    const msg = encodeURIComponent(
      `${this.businessName}\n${this.sDescription}\n${this.profileUrl}`,
    );
    window.open(`https://wa.me/?text=${msg}`, '_blank');
  }

  shareFacebook() {
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(this.profileUrl)}`,
      '_blank',
    );
  }

  shareTwitter() {
    window.open(
      `https://twitter.com/intent/tweet?url=${encodeURIComponent(this.profileUrl)}`,
      '_blank',
    );
  }

  async shareToInstagram(base64Image: string) {
    const blob = await (await fetch(base64Image)).blob();
    const file = new File([blob], this.shareFileName(), { type: blob.type || 'image/png' });
    const text = `${this.businessName}\n${this.sDescription}\n${this.profileUrl}`.trim();

    await this.copyToClipboard(text);

    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: this.businessName || 'Share',
        text,
      });
    } else {
      this.downloadImage(base64Image);
      if (navigator.share) {
        await navigator.share({
          title: this.businessName || 'Share',
          text,
          url: this.profileUrl,
        });
      }
    }
  }

  private copyToClipboard(text: string): Promise<void> {
    if (navigator.clipboard?.writeText) {
      return navigator.clipboard.writeText(text);
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    textarea.remove();
    return Promise.resolve();
  }

  private shareFileName(): string {
    return `${this.businessName || 'business'}-post.png`
      .replace(/[^a-z0-9.-]+/gi, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase();
  }

  private downloadImage(imageUrl: string): void {
    const link = document.createElement('a');
    link.download = this.shareFileName();
    link.href = imageUrl;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  closeDialog() {
    this.ref.close();
  }
}
