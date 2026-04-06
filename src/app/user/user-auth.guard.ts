import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { Observable } from 'rxjs';
import { UserAuthService } from './user-auth.service';
@Injectable({
  providedIn: 'root'
})
export class UserAuthGuard implements CanActivate {
  constructor(private auth: UserAuthService, private router: Router) {
  }
  check: boolean = false;
  canActivate() {
    if (this.auth.Isloggedin()) {
      return true;
    } else {
      this.router.navigate(['/Login']);
      return false;
    }
  }

  
}
