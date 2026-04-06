import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { AdminAuthService} from'./admin/admin-auth.service'
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
@Injectable()
export class AdminInterceptor implements HttpInterceptor {

 constructor(private authService: AdminAuthService, private router: Router) { }
   
   intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
     //console.log('Intercepting request:', request); // Log to check if interceptor is called
     // Get the token from AuthService
     const token = this.authService.getToken();
     // Clone the request and set the new header if the token exists
     if (token) {
       // request = request.clone({
       //   setHeaders: {
       //     authorization: `${token}`
       //   }
       // });
     }
 
     return next.handle(request).pipe(
       catchError((error: HttpErrorResponse) => {
         if (error.status === 401 || error.status === 403) {
           Swal.fire("Warning!", 'Your session has expired', "warning").then(() => {
             localStorage.removeItem('admin');
             localStorage.clear();
             this.router.navigate(['Admin']); // Redirect to home or login page
           });
         }
         return throwError(() => error);
       })
     );
   }
}
