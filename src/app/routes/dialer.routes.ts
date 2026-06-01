import { Component } from "@angular/core";
import { FullLayoutComponent } from "../full-layout/full-layout.component";
import { authGuard } from "../core/guard/auth.guard";
import { Routes } from "@angular/router";
import { DialerComponent } from "../components/dialer/dialer.component";

export const DIALER_ROUTES: Routes=[
    {
        path:'',
        component:FullLayoutComponent,
        canActivateChild: [authGuard],
        children:[
            {
                path:'',
                component:DialerComponent,
                data: {
            module: 'dialer',
            action: 'manage',
            header: {
                type: 'LISTING',
                title: 'Dialer Dashboard',
                showSearch: true,
                buttonLabel: 'Add New Lead',
                buttonAction: 'leads/add',
            },
           },   
            }
        ]

    }
]