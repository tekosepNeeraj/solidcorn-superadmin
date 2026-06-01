import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-viewprofile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './viewprofile.component.html',
  styleUrl: './viewprofile.component.css',
})
export class ViewprofileComponent {
  @Input() form!: FormGroup;

  

}
