import { Injectable, Output, EventEmitter } from '@angular/core';
import { first, map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs/internal/Observable';
import { Url } from 'src/app/url/url';

@Injectable({
  providedIn: 'root',
})
export class AdminApiService {
  constructor(private httpClient: HttpClient) { }
  baseUrl: string = Url.Url;


  //---------------------------------------------------------------------------//

  login(email: string, password: string) {
    return this.httpClient
      .post<any>(`${this.baseUrl}'/login`, { email, password })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
}
