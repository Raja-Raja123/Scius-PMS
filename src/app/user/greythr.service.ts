import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders ,HttpContext } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SKIP_AUTH } from '../skip-auth.token';
@Injectable({
  providedIn: 'root'
})
export class GreythrService {
  private companyDomain = 'ecometrixconsultants.greythr.com';  
  private username = 'Anshuman';  
  private password = '6d3ccfbd-e5d8-4fa5-ba72-2893100f073f';  

  constructor(private http: HttpClient) { }

  getAccessToken(): Observable<any> {
    const url = `https://${this.companyDomain}/uas/v1/oauth2/client-token`;

    const authString = btoa(`${this.username}:${this.password}`);

    const headers = new HttpHeaders({
      'Authorization': `Basic ${authString}`
    });

    return this.http.post(
      url,
      {},
      {
        headers,
        context: new HttpContext().set(SKIP_AUTH, true)
      }
    );
  }

}
