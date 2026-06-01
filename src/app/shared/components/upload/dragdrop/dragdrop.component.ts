import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OpendialogService } from '../../../services/dialog/opendialog.service';

@Component({
  selector: 'app-dragdrop',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dragdrop.component.html',
  styleUrls: ['./dragdrop.component.css'],
})
export class DragdropComponent {
  constructor(private _opendialogService: OpendialogService) {}

  @Output() filesChange = new EventEmitter<File[]>();

  files: {
    file: File;
    preview?: string | ArrayBuffer | null;
  }[] = [];

  isDragging = false;
  maxFileSize = 5 * 1024 * 1024; // 5MB
  allowedTypes = ['image/png', 'image/jpeg', 'image/jpg'];

  // ---------------- Drag Events ----------------

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDragging = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragging = false;

    if (event.dataTransfer?.files.length) {
      this.handleFiles(event.dataTransfer.files);
    }
  }

  // ---------------- Input Select ----------------

  onFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.handleFiles(input.files);
    }
  }

  // ---------------- Core Logic ----------------

  private handleFiles(fileList: FileList) {
    Array.from(fileList).forEach((file) => {
      if (!this.allowedTypes.includes(file.type)) {
        alert('Only JPG & PNG files allowed');
        return;
      }

      if (file.size > this.maxFileSize) {
        alert('Max file size is 5MB');
        return;
      }

      const reader = new FileReader();

      reader.onload = () => {
        this.files.push({
          file,
          preview: reader.result,
        });

        this.emitFiles();
      };

      reader.readAsDataURL(file);
    });
  }

  openPlanPopup() {
       const messages = {
         title: 'Unlock More Power for Your Business',
         description:
           'Upgrade your plan to unlock powerful tools that help you manage more leads, automate workflows, and grow your business faster.',
       };
       this._opendialogService.openUpgradeDialog(messages);
  }

  removeFile(index: number) {
    this.files.splice(index, 1);
    this.emitFiles();
  }

  private emitFiles() {
    this.filesChange.emit(this.files.map((f) => f.file));
  }

  formatSize(bytes: number): string {
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
  }
}
