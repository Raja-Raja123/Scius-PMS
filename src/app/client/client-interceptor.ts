import { Injectable } from '@angular/core';
import {
    HttpRequest,
    HttpHandler,
    HttpEvent,
    HttpInterceptor,
    HttpErrorResponse
} from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { ClientAuthService } from './client-auth.service';

@Injectable()
export class ClientInterceptor implements HttpInterceptor {

    constructor(
        private authService: ClientAuthService,
        private router: Router
    ) { }

    intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

        // Check if this is a client API request
        const isClientApi = request.url.includes('/api/client/');

        if (isClientApi) {
            const token = this.authService.getToken();

            console.log('🔵 Client Interceptor - Request:', request.url);
            console.log('🔵 Client Interceptor - Token exists:', !!token);

            if (token) {
                request = request.clone({
                    setHeaders: {
                        Authorization: `Bearer ${token}`
                    }
                });
                console.log('🔵 Token added to request');
            } else {
                console.warn('⚠️ No client token found for:', request.url);
            }
        }

        return next.handle(request).pipe(
            catchError((error: HttpErrorResponse) => {
                console.error('🔴 Client API Error:', error.status, error.url);

                if (error.status === 401 || error.status === 403) {
                    console.log('🔴 Client session expired');
                    Swal.fire("Warning!", 'Your session has expired. Please login again.', "warning").then(() => {
                        this.authService.logout();
                        this.router.navigate(['/client/login']);
                    });
                }
                return throwError(() => error);
            })
        );
    }
}