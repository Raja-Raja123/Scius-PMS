// import { Injectable } from '@angular/core';

// @Injectable({
//   providedIn: 'root'
// })
// export class ClientAuthService {

//   constructor() { }

//   setToken(token: string) {
//     localStorage.setItem('client_token', token);
//   }

//   getToken(): string | null {
//     return localStorage.getItem('client_token');
//   }

//   setClientData(data: any) {
//     localStorage.setItem('client_data', JSON.stringify(data));
//   }

//   getClientData(): any {
//     const data = localStorage.getItem('client_data');
//     return data ? JSON.parse(data) : null;
//   }

//   getClientId(): number | null {
//     const clientData = this.getClientData();
//     return clientData ? clientData.id : null;
//   }

//   getClientName(): string {
//     const clientData = this.getClientData();
//     return clientData ? clientData.name || clientData.company_name || 'Client' : 'Client';
//   }

//   isLoggedIn(): boolean {
//     return this.getToken() !== null;
//   }

//   logout() {
//     localStorage.removeItem('client_token');
//     localStorage.removeItem('client_data');
//     this.router.navigate(['/client/login']);
//   }

//   // Add router if needed
//   private router: any;
//   setRouter(router: any) {
//     this.router = router;
//   }
// }
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class ClientAuthService {

  constructor(private router: Router) { }

  setToken(token: string) {
    localStorage.setItem('client_token', token);
  }

  getToken(): string | null {
    return localStorage.getItem('client_token');
  }

  setClientData(data: any) {
    localStorage.setItem('client_data', JSON.stringify(data));
  }

  getClientData(): any {
    const data = localStorage.getItem('client_data');
    return data ? JSON.parse(data) : null;
  }

  getClientId(): number | null {
    const clientData = this.getClientData();
    return clientData ? clientData.id : null;
  }

  getClientName(): string {
    const clientData = this.getClientData();
    return clientData ? clientData.name || clientData.company_name || 'Client' : 'Client';
  }

  isLoggedIn(): boolean {
    return this.getToken() !== null;
  }

  logout() {
    localStorage.removeItem('client_token');
    localStorage.removeItem('client_data');
    this.router.navigate(['/client/login']);
  }
}