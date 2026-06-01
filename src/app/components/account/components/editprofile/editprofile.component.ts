import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { FormErrorsComponent } from '../../../../shared/components/form-errors/form-errors.component';
import { EditorModule } from 'primeng/editor';

@Component({
  selector: 'app-editprofile',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    FormErrorsComponent,
    EditorModule,
  ],
  templateUrl: './editprofile.component.html',
  styleUrl: './editprofile.component.css',
})
export class EditprofileComponent implements OnChanges {
  submitted: boolean = false;
  myName: string = '';
  @Input() form!: FormGroup;
  @Input() countries: { dial: string }[] = [];
  @Output() cancel = new EventEmitter<void>();
  @Output() save = new EventEmitter<void>();

  constructor(private fb: FormBuilder) {}

  ngOnInit() {
    this.addVideo();
  }
  ngOnChanges() {}
  get f() {
    return this.form.controls;
  }

  get videos(): FormArray {
    return this.form.get('videos') as FormArray;
  }

  getCtrl(path: string) {
    return this.form.get(path);
  }
  onSave() {
    if (this.form.valid) {
      this.save.emit(this.form.value);
    } else {
      this.form.markAllAsTouched();
    }
  }

  addVideo() {
    const videoGroup = this.fb.group({
      url: [''],
    });
    this.videos.push(videoGroup);
  }

  removeVideo(index: number) {
    this.videos.removeAt(index);
  }

  getVideoGroup(index: number): FormGroup {
    return this.videos.at(index) as FormGroup;
  }
  onCancel() {
    this.cancel.emit();
  }
}
