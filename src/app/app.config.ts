import { ApplicationConfig, isDevMode } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { errorInterceptor } from './core/interceptors/errors.interceptor';
import { ConfirmationService, MessageService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { apiPrefixInterceptor } from './core/interceptors/api-prefix.interceptor';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { usersReducer } from './core/store/users/ users.reducer';
import { UsersEffects } from './core/store/users/ users.effects';
import { customFieldsReducer } from './core/store/custom-fields/custom-fields.reducer';
import { CustomFieldsEffects } from './core/store/custom-fields/custom-fields.effects';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    MessageService,
    ConfirmationService,
    DialogService,
    provideHttpClient(
      withInterceptors([
        apiPrefixInterceptor,
        authInterceptor,
        errorInterceptor,
      ]),
    ),
    provideAnimations(),
    provideStore({
      users: usersReducer,
      customFields: customFieldsReducer,
    }),
    provideEffects([UsersEffects, CustomFieldsEffects]),
    provideStoreDevtools({ maxAge: 25, logOnly: !isDevMode() }),
  ],
};
