import { Component, inject } from '@angular/core';
import { BadgeModule } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';
import { FileUploadModule } from 'primeng/fileupload';
import { ProgressBarModule } from 'primeng/progressbar';
import { ToastModule } from 'primeng/toast';
import { MessageService, PrimeNGConfig } from 'primeng/api';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-singlefile',
  standalone: true,
  imports: [
    BadgeModule,
    ButtonModule,
    FileUploadModule,
    ProgressBarModule,
    ToastModule,
    CommonModule,
    FileUploadModule,
  ],
  providers: [MessageService],
  templateUrl: './singlefile.component.html',
  styleUrl: './singlefile.component.css',
})
export class SinglefileComponent {
  constructor(private config: PrimeNGConfig) {}
  private messageService = inject(MessageService);
  files: any[] = [];
  totalSize: number = 0;
  totalSizePercent: number = 0;

 onRemoveTemplatingFile(event: any, file: any, removeFileCallback: any, index: number) {
  removeFileCallback(event, index);
  this.totalSize -= file.size;
  this.totalSizePercent = (this.totalSize / 1000000) * 100;
}

  onClearTemplatingUpload(clear: any) {
    clear();
    this.totalSize = 0;
    this.totalSizePercent = 0;
  }

  onTemplatedUpload() {
    this.messageService.add({
      severity: 'info',
      summary: 'Success',
      detail: 'File Uploaded',
      life: 3000,
    });
  }

onSelectedFiles(event: any) {
  this.files = event.currentFiles;

  this.totalSize = this.files.reduce(
    (sum, file) => sum + file.size,
    0
  );

  this.totalSizePercent = (this.totalSize / 1000000) * 100;
}

  uploadEvent(callback: any) {
    callback();
  }

  formatSize(bytes: number): string {
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];

    if (bytes === 0) return '0 B';

    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
  }
}
