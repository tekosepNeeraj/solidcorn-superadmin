import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-success',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './success.component.html',
  styleUrl: './success.component.css',
})
export class SuccessComponent {
  email: string = '';
  constructor(private _router: Router) {}

  ngOnInit() {
    const navEmail = this._router.getCurrentNavigation();
    this.email =
      navEmail?.extras.state?.['email'] ?? history.state['email'] ?? null;
    if (this.email != null && this.email != '') {
    } else {
      this._router.navigate(['/sign-in']);
    }
  }
}
