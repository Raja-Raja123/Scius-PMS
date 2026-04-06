import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { Observable } from 'rxjs';
import { AdminAuthService } from './admin-auth.service';

@Injectable({
  providedIn: 'root',
})
export class AdminAuthGuard implements CanActivate {
  constructor(private auth: AdminAuthService, private router: Router) {
   
  }
  check: boolean = false;

  canActivate() {
    if (this.auth.Isloggedin()) {
      return true;
    } else {
      this.router.navigate(['Admin']);
      return false;
    }
  }
}
