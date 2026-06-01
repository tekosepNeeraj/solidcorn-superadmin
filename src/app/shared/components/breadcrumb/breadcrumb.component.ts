import { Component, OnInit, OnDestroy } from '@angular/core';
import { BreadcrumbService ,BreadcrumbItem} from '../../../core/services/breadcrumb/breadcrumb.service';
import { Subscription } from 'rxjs';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ButtonComponent } from '../button/button.component';

@Component({
  selector: 'app-breadcrumb',
  standalone: true,
  imports: [RouterLink, CommonModule, ButtonComponent],
  templateUrl: './breadcrumb.component.html',
})
export class BreadcrumbComponent implements OnInit {
  breadcrumbdata: BreadcrumbItem[] = [];
  private sub!: Subscription;
  received!: number | null;
  breadCrumbList: any[] = [];
  brdVisibility: number = 1;
  btnLableSubject:string='';
  componentIdentifySubject:string='';

  constructor(private _breadcrumbservice: BreadcrumbService) {}

  ngOnInit() {
    this._breadcrumbservice.breadcrumbData.subscribe((data) => {
      this.breadCrumbList = data;
    });

    this._breadcrumbservice.BreadCrumbVisibility.subscribe((data) => {
      this.brdVisibility = data;
    });

    this._breadcrumbservice.componentIdentifySubject.subscribe((data) => {
      this.componentIdentifySubject = data;
    });

   this._breadcrumbservice.btnLableSubject.subscribe((data) => {
      this.btnLableSubject = data;
    });
  }

  handleAction(data: string, event: any) {}
}
