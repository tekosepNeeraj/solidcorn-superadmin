import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { EditprofileComponent } from './components/editprofile/editprofile.component';
import { ViewprofileComponent } from './components/viewprofile/viewprofile.component';
import { ProfileheaderComponent } from './components/profileheader/profileheader.component';
import { HttpService } from '../../core/services/http/http.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [
    EditprofileComponent,
    ViewprofileComponent,
    ProfileheaderComponent,
    ReactiveFormsModule,
    FormsModule,
    CommonModule,
  ],
  templateUrl: './account.component.html',
  styleUrl: './account.component.css'
})
export class AccountComponent {

  private readonly apiUrl: string = environment.apiUrl;
    isEditMode = false;
    loading = true;
    profileRecords: any = [];
  
    profileForm: FormGroup;
    myname!: string | null;
  
    bannerPreview: string | null = null;
    avatarPreview: string | null = null;
  
    userName: string = '';
  
    countries = [
      { name: 'India', dial: '+91', flag: '🇮🇳' },
      { name: 'United States', dial: '+1', flag: '🇺🇸' },
      { name: 'United Kingdom', dial: '+44', flag: '🇬🇧' },
      { name: 'Canada', dial: '+1', flag: '🇨🇦' },
      { name: 'Australia', dial: '+61', flag: '🇦🇺' },
      { name: 'UAE', dial: '+971', flag: '🇦🇪' },
      { name: 'Saudi Arabia', dial: '+966', flag: '🇸🇦' },
      { name: 'Germany', dial: '+49', flag: '🇩🇪' },
      { name: 'France', dial: '+33', flag: '🇫🇷' },
      { name: 'Japan', dial: '+81', flag: '🇯🇵' },
      { name: 'China', dial: '+86', flag: '🇨🇳' },
      { name: 'Brazil', dial: '+55', flag: '🇧🇷' },
    ];
  
    constructor(
      private fb: FormBuilder,
      private _httpService: HttpService,
      private _messageService: MessageService,
    ) {
      this.profileForm = this.fb.group({
        business: this.fb.group({
          name: ['', [Validators.required, Validators.minLength(3)]],
          username: ['', [Validators.required, Validators.minLength(3)]],
          shortDescription: ['', [Validators.maxLength(100)]],
          longDescription: [
            '',
            [Validators.required, Validators.minLength(20)],
          ],

          location: this.fb.group({
            address: ['', Validators.required],
            city: ['', Validators.required],
            state: ['', Validators.required],
            lat: [''],
            lng: [''],
          }),

          contact: this.fb.group({
            phone: [
              '',
              [Validators.required, Validators.pattern(/^[0-9]{10}$/)],
            ],
            whatsapp: [
              '',
              [Validators.required, Validators.pattern(/^[0-9]{10}$/)],
            ],
            email: ['', [Validators.required, Validators.email]],
          }),
        }),

        assets: this.fb.group({
          asset: this.fb.group({
            assetsTitle: ['', Validators.required],
            assetsDescription: ['', Validators.required],
          }),
        }),

        videos: this.fb.array([]),

        user: this.fb.group({
          socialLinks: this.fb.group({
            instagram: [''],
            facebook: [''],
            twitter: [''],
            linkedin: [''],
          }),
        }),
      });
    }
  
    get f() {
      return this.profileForm.controls;
    }
    ngOnInit() {
      this.myname = localStorage.getItem('welcomeName');
      this.userName = localStorage.getItem('userName') || '';
      this.profiles();
      this.profileForm.get('business.username')?.setValue(this.userName);
      this.profileForm.get('business.username')?.disable();
    }
  
    toggleEdit() {
      this.isEditMode = true;
    }
  
    cancelEdit() {
      this.isEditMode = false;
    }
  
    saveProfile() {
      console.log(this.profileForm.value);
      this.isEditMode = false;
    }
  
    onBannerChange(event: any) {
      const file = event.target.files[0];
      if (file) {
        this.bannerPreview = URL.createObjectURL(file);
      }
    }
  
    onAvatarChange(event: any) {
      const file = event.target.files[0];
      if (file) {
        this.avatarPreview = URL.createObjectURL(file);
      }
    }
  
    handleMediaUpload(event: { file: File; type: string }) {
      const previewUrl = URL.createObjectURL(event.file);
      if (event.type === 'PROFILE') {
        this.avatarPreview = previewUrl;
      }
      if (event.type === 'COVER') {
        this.bannerPreview = previewUrl;
      }
  
      const formData = new FormData();
      formData.append('file', event.file);
      formData.append('type', event.type);
  
      this._httpService
        .PostImage(`${this.apiUrl}admin/profile/media`, formData)
        .subscribe({
          next: (res: any) => {
            this.showSuccessToaster(res.message);
            this.profiles();
          },
          error: (err) => {
            console.error('Upload failed', err);
          },
        });
    }
  
    profiles() {
      this._httpService.get(`${this.apiUrl}admin/profile`).subscribe((res) => {
        if (res.data) {
          this.profileRecords = res.data;
          this.bannerPreview = this.profileRecords.user.coverImage;
          this.avatarPreview = this.profileRecords.user.profileImage;
          this.setValue(this.profileRecords);
        } else {
          this.profileRecords = [];
        }
      });
    }
  
    setValue(data: any) {
      this.profileForm.patchValue({
        business: {
          name: data?.business?.name || '',
          shortDescription: data?.business?.shortDescription || '',
          longDescription: data?.business?.longDescription || '',
  
          location: {
            address: data?.business?.location?.address || '',
            city: data?.business?.location?.city || '',
            state: data?.business?.location?.state || '',
          },
  
          contact: {
            phone: data?.business?.contact?.phone || '',
            whatsapp: data?.business?.contact?.whatsapp || '',
            email: data?.business?.contact?.email || '',
          },
        },
  
        assets: {
          asset: {
            // assetsDescription:data?asset?.assetsDescription||'',
            // assetsTitle:data?asset?.assetsTitle||'',
            assetsDescription: '',
            assetsTitle: '',
          },
        },
  
        user: {
          socialLinks: {
            instagram: data?.user?.socialLinks?.instagram || '',
            twitter: data?.user?.socialLinks?.twitter || '',
            linkedin: data?.user?.socialLinks?.linkedin || '',
            facebook: data?.user?.socialLinks?.facebook || '',
          },
        },
      });
    }
  
    onProfileSave(formData: any) {
      // console.log('dfd', formData);/
const { videos, ...cleanData } = formData;
      if(formData!=''){
      this._httpService
        .putSec(`${this.apiUrl}admin/profile`, cleanData)
        .subscribe((res: any) => {
          this.showSuccessToaster(res.message);
          this.isEditMode = false;
        });
      }
    }
  
    showSuccessToaster(message: string) {
      this._messageService.add({
        severity: 'success',
        summary: 'Success',
        detail: message,
      });
    }
  
    showErrorToaster(message: string) {
      this._messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: message,
      });
    }

}
