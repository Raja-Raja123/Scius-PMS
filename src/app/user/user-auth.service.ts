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
export class UserAuthService {
  user_authcheckUrl: string = Url.Url +'/Userapi/user_authcheck';
  user: any;
  uid: any;
  token: any;
  status: boolean = false;
  headerss: any;
  constructor(private httpClient: HttpClient, routerr: Router) {
    this.token = localStorage.getItem('token');
    // console.log( this.token);
  }
  Isloggedin() {
    return !!localStorage.getItem('token');
  }
  getToken(): string | null {
    return localStorage.getItem('token');
  }
}
