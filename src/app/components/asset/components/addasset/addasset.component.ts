import { CommonModule,Location } from '@angular/common';
import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { FormErrorsComponent } from '../../../../shared/components/form-errors/form-errors.component';
import { EditorModule } from 'primeng/editor';
import { BodyComponent } from '../../../../shared/components/layouts/body/body.component';
import { environment } from '../../../../../environments/environment';
import { HttpService } from '../../../../core/services/http/http.service';
import { MessageService } from 'primeng/api';
import { StateService } from '../../../../core/services/state/state.service';
import { OpendialogService } from '../../../../shared/services/dialog/opendialog.service';
import { AutoslugDirective } from '../../../../shared/directive/slug/autoslug.directive';

@Component({
  selector: 'app-addasset',
  standalone: true,
  imports: [
    RouterLink,
    CommonModule,
    ButtonComponent,
    ReactiveFormsModule,
    ProgressSpinnerModule,
    FormErrorsComponent,
    EditorModule,
    BodyComponent,
    AutoslugDirective,
  ],
  templateUrl: './addasset.component.html',
  styleUrl: './addasset.component.css',
})
export class AddassetComponent {
  productForms!: FormGroup;
  imageFiles: File[] = [];
  existingImages: any[] = [];
  imagePreviews: string[] = [];
  loading: boolean = false;
  productId: number = 0;
  products: any[] = [];
  btnLabel: string = 'Save';
  btnAction: string = 'save';
  submitted: boolean = false;
  formStatus: boolean = true;
  totalProduct: number = 0;
  productLimit: number = 0;
  productImages: {
    id?: number;
    file?: File;
    src: string;
    isPrimary?: boolean;
  }[] = [];
  private apiUrl = environment.apiUrl;
  constructor(
    private _router: Router,
    private fb: FormBuilder,
    private _httpService: HttpService,
    private _messageService: MessageService,
    private _loaderService: StateService,
    private _location: Location,
    private _opendialog: OpendialogService,
  ) {}

  ngOnInit() {
    const features = JSON.parse(localStorage.getItem('features') || '{}');
    this.productLimit = features.limits.products.max;
    this.totalProduct = Number(localStorage.getItem('totalProduct'));

    const naviGation = this._router.getCurrentNavigation();
    this.productId =
      naviGation?.extras?.state?.['productId'] ??
      history.state['productId'] ??
      null;
    this.products =
      naviGation?.extras?.state?.['products'] ??
      history.state['products'] ??
      null;
    this.InitialForms(this.products);

    this.productForms.statusChanges.subscribe((formdata) => {
      if (formdata === 'VALID') {
        this.formStatus = false;
      } else {
        this.formStatus = true;
      }
    });
  }

  get f() {
    return this.productForms.controls;
  }

  onImageSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const selectedFiles = Array.from(input.files);

    if (this.imageFiles.length + selectedFiles.length > 5) {
      this.hideErrorToaster('You can upload maximum 5 images only');
      input.value = '';
      return;
    }

    const maxSize = 1000 * 1024; // 1000 KB

    const allowedTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
      'image/heic',
      'image/heif',
    ];

    selectedFiles.forEach((file: File) => {
      if (!allowedTypes.includes(file.type)) {
        this.hideErrorToaster('Only JPG, JPEG, PNG, WEBP images are allowed');
        return;
      }

      if (file.size > maxSize) {
        this.hideErrorToaster('Image size should not be greater than 1000 KB');
        return;
      }

      this.imageFiles.push(file);

      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreviews.push(reader.result as string);
      };

      reader.readAsDataURL(file);
    });

    input.value = '';
  }

  removeImage(index: number) {
    this.imageFiles.splice(index, 1);
    this.imagePreviews.splice(index, 1);
    console.log(this.imagePreviews, 'imagePreviews');
    const getsingleImage = this.existingImages[index];
    this._httpService
      .delete(`${this.apiUrl}admin/products/image/`, getsingleImage.id)
      .subscribe((res: any) => {
        if (res) {
          this.showSuccessToaster(res.message);
        } else {
          this.hideErrorToaster(res.message);
        }
      });
    this.productForms.updateValueAndValidity();
    this.formStatus = this.productForms.invalid;
  }

  handleAction(action: string, event: Event) {
    switch (action) {
      case 'save':
        this.submitProduct();
        break;
      case 'back':
        this.redirectToProductList();
        break;
      case 'edit':
        this.submitProduct();
        break;
      case 'cancel':
        this.cancel();
        break;
      default:
        console.warn('Unknown action');
    }
  }

  onToggleStartingPrice(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    this.productForms
      .get('isStartingPrice')
      ?.setValue(checked ? 'true' : 'false');
  }

  onToggleStatus(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    this.productForms.get('isActive')?.setValue(checked ? 'true' : 'false');
  }

  submitProduct() {
    if (this.totalProduct <= this.productLimit) {
      this.submitted = true;
      if (this.productForms.invalid) {
        this.productForms.markAllAsTouched();
        return;
      }
      const formData = new FormData();
      formData.append('name', this.productForms.value.name);
      formData.append('brand', this.productForms.value.brand);
      formData.append('sku', this.productForms.value.sku);
      formData.append('mrp', String(this.productForms.value.mrp));
      formData.append('price', String(this.productForms.value.price));
      formData.append('description', this.productForms.value.description);
      formData.append('isActive', this.productForms.value.isActive);
      formData.append('buttonLabel', this.productForms.value.buttonLabel);
      // formData.append(
      //   'isStartingPrice',
      //   this.productForms.value.isStartingPrice,
      // );
      if (
        this.productForms.value.journeyUrl != '' ||
        this.productForms.value.journeyUrl != undefined
      ) {
        formData.append('journeyUrl', this.productForms.value.journeyUrl);
      }

      this.imageFiles.forEach((file) => {
        formData.append('images', file);
      });
      if (this.productId != null && this.products != null) {
        this.onProductEdit(formData, this.productId);
      } else {
        this.SaveProduct(formData);
      }
    } else {
      this.showDialog();
    }
  }

  SaveProduct(data: any) {
    this.showLoader();
    this._httpService
      .PostImage(`${this.apiUrl}admin/products`, data)
      .subscribe({
        next: (res: any) => {
          if (res.status != 'error') {
            this.showSuccessToaster(res.message);
            this.hideLoader();
            this._router.navigate(['/assets']);
          } else {
            this.hideErrorToaster(res.message);
            this.loading = false;
          }
        },
        error: () => {
          this.hideLoader();
          this.InitialForms();
          this.imageFiles = [];
        },
      });
  }

  onProductEdit(data: any, productId: number) {
    this.showLoader();
    this._httpService
      .PutImage(`${this.apiUrl}admin/products/`, productId, data)
      .subscribe({
        next: (res: any) => {
          if (res.status != 'error') {
            this.showSuccessToaster(res.message);
            this.hideLoader();
            this.redirectToProductList();
          } else {
            this.hideErrorToaster(res.message);
            this.loading = false;
          }
        },
        error: () => {
          this.hideLoader();
          this.InitialForms();
          this.imageFiles = [];
        },
      });
  }

  redirectToProductList() {
    this._router.navigate(['/assets']);
  }
  cancel() {
    this._location.back();
  }

  InitialForms(data?: any) {
    this.productForms = this.fb.group({
      name: ['', Validators.required],
      brand: ['', Validators.required],
      sku: ['', Validators.required],
      mrp: [
        '',
        [Validators.required, Validators.min(1), Validators.max(999999)],
      ],
      price: [
        '',
        [Validators.required, Validators.min(1), Validators.max(999999)],
      ],
      description: ['', Validators.required],
      isActive: ['true', Validators.required],
      buttonLabel: ['Order Now', Validators.required],
      journeyUrl: [''],
      isStartingPrice: [''],
    });

    if (data) {
      this.btnLabel = 'Update';
      this.btnAction = 'edit';

      this.productForms.patchValue({
        name: data.name,
        brand: data.brand,
        sku: data.sku,
        mrp: data.mrp,
        price: data.price,
        description: data.description,
        isActive: data.isActive,
        buttonLabel: data.buttonLabel ?? 'Order Now',
        journeyUrl: data.journeyUrl,
          isStartingPrice: data.isStartingPrice ?? 'false',
      });

      this.loadProductForEdit(data);
    } else {
      this.btnLabel = 'Save';
      this.formStatus = true;
      this.imagePreviews = [];
    }
  }

  showSuccessToaster(message: string) {
    this._messageService.add({
      severity: 'success',
      summary: 'Success',
      detail: message,
    });
  }

  hideErrorToaster(message: string) {
    this._messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: message,
    });
  }

  showLoader() {
    this._loaderService.showLoader();
  }
  hideLoader() {
    this._loaderService.hideLoader();
  }

  loadProductForEdit(product: any) {
    this.existingImages = product.images;
    this.imagePreviews = product.images.map((img: any) => img.imageUrl);
  }

  showDialog() {
    this._opendialog.openUpgradeDialog({
      message: 'Product limit exceeded',
      title: 'You’ve reached your daily lead creation limit for the free plan.',
      description:
        'Upgrade your plan to add more leads and grow your pipeline without interruptions.',
    });
  }
}
