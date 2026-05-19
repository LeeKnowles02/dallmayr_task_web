import { APP_INITIALIZER, ApplicationConfig, inject, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptorsFromDi, HTTP_INTERCEPTORS } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { routes } from './app.routes';
import { AuthInterceptor } from './core/auth/auth.interceptor';
import { AuthService } from './core/auth/auth.service';

function bootstrapCurrentUser(): () => Promise<void> {
  const auth = inject(AuthService);
  return () => {
    if (!auth.isLoggedIn) {
      return Promise.resolve();
    }
    return firstValueFrom(auth.loadCurrentUser())
      .then(user => {
        if (user.role !== 'Admin') {
          auth.clearSession();
        }
      })
      .catch(() => auth.clearSession());
  };
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptorsFromDi()),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true,
    },
    {
      provide: APP_INITIALIZER,
      useFactory: bootstrapCurrentUser,
      multi: true,
    },
  ]
};
