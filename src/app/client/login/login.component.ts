import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import Swal from 'sweetalert2';
import { ClientAuthService } from '../client-auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;
  hide = true;
  loading = false;

  private apiUrl = 'https://scius.tech/link/sciuspms/API/public/index.php/api/clients/login';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private http: HttpClient,
    private authService: ClientAuthService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  // login() {
  //   if (this.loginForm.invalid) {
  //     Swal.fire('Error', 'Please fill email and password correctly', 'error');
  //     return;
  //   }

  //   this.loading = true;

  //   const loginData = {
  //     email: this.loginForm.value.email,
  //     password: this.loginForm.value.password
  //   };

  //   this.http.post(this.apiUrl, loginData).subscribe({
  //     next: (response: any) => {
  //       this.loading = false;

  //       // IMPORTANT: Response is an ARRAY, not an object
  //       const responseData = response[0];

  //       if (responseData && responseData.status === 1) {
  //         // Store token
  //         if (responseData.token) {
  //           this.authService.setToken(responseData.token);
  //         }

  //         // Store client data
  //         if (responseData.client) {
  //           this.authService.setClientData(responseData.client);
  //         }

  //         Swal.fire({
  //           icon: 'success',
  //           title: 'Success',
  //           text: responseData.message || 'Login successful!',
  //           timer: 1500,
  //           showConfirmButton: false
  //         });

  //         // Redirect to dashboard
  //         this.router.navigate(['/client/dashboard']);
  //       } else {
  //         Swal.fire({
  //           icon: 'error',
  //           title: 'Login Failed',
  //           text: responseData?.message || 'Invalid email or password',
  //         });
  //       }
  //     },
  //     error: (error) => {
  //       this.loading = false;
  //       console.error('Login error:', error);

  //       Swal.fire({
  //         icon: 'error',
  //         title: 'Login Failed',
  //         text: 'Something went wrong. Please try again.',
  //       });
  //     }
  //   });
  // }
  login() {
    if (this.loginForm.invalid) {
      Swal.fire('Error', 'Please fill email and password correctly', 'error');
      return;
    }

    this.loading = true;

    const loginData = {
      email: this.loginForm.value.email,
      password: this.loginForm.value.password
    };

    console.log('Attempting login with:', loginData.email);

    this.http.post(this.apiUrl, loginData).subscribe({
      next: (response: any) => {
        this.loading = false;

        console.log('Full login response:', response);

        const responseData = response[0];
        console.log('Parsed response:', responseData);

        if (responseData && responseData.status === 1) {
          // Store token
          if (responseData.token) {
            this.authService.setToken(responseData.token);
            console.log('Token stored:', responseData.token);
          }

          // Store client data
          if (responseData.client) {
            this.authService.setClientData(responseData.client);
            console.log('Client data stored:', responseData.client);
            console.log('Client ID:', responseData.client.id);
          }

          Swal.fire({
            icon: 'success',
            title: 'Success',
            text: responseData.message || 'Login successful!',
            timer: 1500,
            showConfirmButton: false
          });

          this.router.navigate(['/client/dashboard']);
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Login Failed',
            text: responseData?.message || 'Invalid email or password',
          });
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('Login error:', error);
        Swal.fire({
          icon: 'error',
          title: 'Login Failed',
          text: 'Something went wrong. Please try again.',
        });
      }
    });
  }

  fillTestCredentials() {
    this.loginForm.patchValue({
      email: 'mona@gmail.com',
      password: 'password123'
    });
  }
}