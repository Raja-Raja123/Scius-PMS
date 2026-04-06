// import { Injectable } from '@angular/core';
// import {
//   HttpRequest,
//   HttpHandler,
//   HttpEvent,
//   HttpInterceptor,
//   HttpErrorResponse
// } from '@angular/common/http';
// import { catchError, Observable, throwError } from 'rxjs';
// import { Router } from '@angular/router';
// import Swal from 'sweetalert2';
// import { UserAuthService } from './user/user-auth.service';

// @Injectable()
// export class UserAuthInterceptor implements HttpInterceptor {

//   constructor(private authService: UserAuthService, private router: Router) { }
 
//   intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
   
//     const token = this.authService.getToken();
    
//     if (token) {
//       request = request.clone({
//         setHeaders: {
//           Authorization: `Bearer ${token}`
//         }
//       });
//       // console.log(request);
//     }

//     return next.handle(request).pipe(
//       catchError((error: HttpErrorResponse) => {
//         if (error.status === 401 || error.status === 403) {
//           Swal.fire("Warning!", 'Your session has expired', "warning").then(() => {
//             localStorage.clear();
//             this.router.navigate(['/Login']); 
//           });
//         }
//         return throwError(() => error);
//       })
//     );
//   }
// }
import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse,
  HttpContextToken
} from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { UserAuthService } from './user/user-auth.service';
import { SKIP_AUTH } from './skip-auth.token';   // ✅ IMPORTANT

@Injectable()
export class UserAuthInterceptor implements HttpInterceptor {

  constructor(private authService: UserAuthService, private router: Router) { }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

    // ✅ If request wants to skip adding Bearer token
    if (request.context.get(SKIP_AUTH)) {
      return next.handle(request);
    }

    // ✔ Normal interceptor continues
    const token = this.authService.getToken();

    if (token) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401 || error.status === 403) {
          Swal.fire("Warning!", 'Your session has expired', "warning").then(() => {
            localStorage.clear();
            this.router.navigate(['/Login']);
          });
        }
        return throwError(() => error);
      })
    );
  }
}

