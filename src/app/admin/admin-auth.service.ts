import { Injectable, Output, EventEmitter } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { first, map } from 'rxjs/operators';
import { empty } from 'rxjs';
import { Router } from '@angular/router';
import { Url } from 'src/app/url/url';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root',
})
export class AdminAuthService {
  admin_authcheckUrl: string = Url.Url +'/Adminapi/admin_authcheck';
  user: any;
  uid: any;
  token: any;
  status: boolean = false;
  headerss: any;

  constructor(private httpClient: HttpClient, routerr: Router) {
    this.token = localStorage.getItem('admin');
  }
  Isloggedin() {
    return !!localStorage.getItem('admin');
  }
  getToken(): string | null {
    return localStorage.getItem('admin');
  }
}
