import { Component } from '@angular/core';
import { FooterComponent } from '../shared/components/layouts/footer/footer.component';
import { SidebarComponent } from '../shared/components/layouts/sidebar/sidebar.component';
import { HeaderComponent } from '../shared/components/layouts/header/header.component';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterOutlet } from '@angular/router';
import { ToastModule } from 'primeng/toast';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { StateService } from '../core/services/state/state.service';
import { routeFadeAnimation } from '../core/animation/route.animation';

@Component({
  selector: 'app-full-layout',
  standalone: true,
  imports: [
    FooterComponent,
    HeaderComponent,
    SidebarComponent,
    CommonModule,
    RouterModule,
    ToastModule,
    ProgressSpinnerModule,
  ],
  templateUrl: './full-layout.component.html',
  styleUrl: './full-layout.component.css',
  animations: [routeFadeAnimation],
})
export class FullLayoutComponent {
  sidebarOpen = false;
  prepareRoute(outlet: RouterOutlet) {
    return outlet?.activatedRouteData;
  }
  loading$ = this._loaderService.loader$;
  constructor(private _loaderService: StateService) {}
  toggleSidebar() {
  this.sidebarOpen = !this.sidebarOpen;
}

  closeSidebar() {
    this.sidebarOpen = false;
  }
}
