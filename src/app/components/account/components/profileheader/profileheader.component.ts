import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { HttpService } from '../../../../core/services/http/http.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-profileheader',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profileheader.component.html',
  styleUrl: './profileheader.component.css',
})
export class ProfileheaderComponent {
  @Input() isEditMode = false;
  @Input() bannerPreview!: string | null;
  @Input() avatarPreview!: string | null;
  @Input() form: any;
  @Input() name!: string | null;
  @Input() username!:string|null;

  localBannerPreview: string | ArrayBuffer | null = null;
  localAvatarPreview: string | ArrayBuffer | null = null;
  selectedBannerFile!: File;


  @Output() edit = new EventEmitter<void>();

  @Output() fileChange = new EventEmitter<{ file: File; type: string }>();

  constructor(private _messageService: MessageService,){}

  ngOnInit(){
  }

onUploadFile(event: any, type: string) {
  const file = event.target.files[0];
  if (!file) return;


  const allowedTypes = ['image/jpeg', 'image/png'];
  const maxSize = 500 * 1024;

  if (!allowedTypes.includes(file.type)) {
    this.showErrorToaster('Only JPG, JPEG and PNG files are allowed');
    event.target.value = '';
    return;
  }

  if (file.size > maxSize) {
    this.showErrorToaster('File size must be less than 500 KB')
    event.target.value = ''; 
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    if (type === 'COVER') {
      this.localBannerPreview = reader.result;
    } else {
      this.localAvatarPreview = reader.result;
    }
  };
  reader.readAsDataURL(file);

  this.fileChange.emit({ file, type });
}

  showErrorToaster(message: string) {
    this._messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: message,
    });
  }


}
