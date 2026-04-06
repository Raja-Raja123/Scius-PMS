import { Component, ViewEncapsulation } from '@angular/core';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import {
  FormControl,
  FormGroup,
  Validators,
  FormBuilder,
  ReactiveFormsModule,
} from '@angular/forms';
import { CarouselModule, OwlOptions } from 'ngx-owl-carousel-o';
import { UserserviceService } from '../user/userservice.service';
import { Url } from 'src/app/url/url';
import Swal from 'sweetalert2';
import { first } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';
@Component({
  selector: 'app-organization',
  templateUrl: './organization.component.html',
  styleUrls: ['./organization.component.css'],
})
export class OrganizationComponent {
  imgUrl = Url.imgUrl;
  message: any;
  hide = true;
  submitted = false;
  result: any;
  status: any;
  msg: any;
  otp: any;
  token: any;
  checkStatus: any;
  loginFrom!: FormGroup;
  logo: any; logg: any; logoUrl: any; name: any;
  captcha: string = '';
  captchaInput: string = '';
  constructor(
    private fb: FormBuilder,
    private dataService: UserserviceService,
    private router: Router,
    private location: Location
  ) { }
  customOptions3: OwlOptions = {
    loop: true,
    mouseDrag: false,
    touchDrag: true,
    pullDrag: false,
    autoplay: true,
    animateOut: 'fadeOut',
    animateIn: 'fadeIn',
    autoplaySpeed: 3000,
    dots: true,
    nav: false,
    responsive: {
      0: {
        items: 1,
      },
      400: {
        items: 1,
      },
      760: {
        items: 1,
      },
      1000: {
        items: 1,
      },
    },
  };
  ngOnInit() {

    this.loginFrom = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
      captcha: ['', [Validators.required]],
    });
    this.generateCaptcha();
    //  this.setOrganizationLogo()
  }
  generateCaptcha() {
    const num1 = Math.floor(Math.random() * 10);
    const num2 = Math.floor(Math.random() * 10);
    this.captcha = `${num1} + ${num2} = ?`; // Simple math problem
  }

  login() {
    this.submitted = true;
    if (this.loginFrom.invalid) {
      return;
    } else {
      const formData = this.loginFrom.value;
      const [num1, num2] = this.captcha
        .split(' + ')
        .map((part) => parseInt(part));
      const expectedAnswer = num1 + num2;
      if (parseInt(this.loginFrom.value.captcha) !== expectedAnswer) {
        Swal.fire('Error', 'CAPTCHA is incorrect', 'error');
        this.generateCaptcha();
        return;
      } else {
        this.dataService
          .login(formData.email, formData.password)
          .pipe(first())
          .subscribe(
            (data) => {
              this.result = data;
              this.status = data.status;
              this.msg = data.message || data.msg;
              if (this.status === 1) {
                localStorage.setItem('token', this.result.token);
                localStorage.setItem('empid', this.result.user.employee_id);
                this.getEmpDetails(data.user.employee_id);

              } else if (this.status === 0) {
                Swal.fire('Error', this.msg || 'Invalid credentials', 'error');
              } else {
                Swal.fire('Error', 'Something went wrong', 'error');
              }
            },
            (error) => {
              console.error('Login error:', error);
              Swal.fire('Error', 'Invalid credential', 'error');
            }
          );

      }
    }
  }
  getEmpDetails(empid: number) {
  this.dataService.getEmpDetails(empid).subscribe({
    next: (res) => {
      const emp = res[0];
      const roles = emp.roles || [];
      // console.log('Employee Roles:', roles);

      let finalRole = 0;

      if (roles.some((r: any) => r.role_code == '3')) {
        // ✅ Highest priority → PM
        finalRole = 3;
      } else if (roles.every((r: any) => r.role_code == '0')) {
        // ✅ All 0 → Employee
        finalRole = 0;
      } else if (roles.length === 1) {
        // ✅ Single role → take it directly (e.g., 2, 4, 5)
        finalRole = parseInt(roles[0].role_code);
      } else {
        // ✅ Multiple roles but no 3 → pick the first non-zero one
        const nonZero = roles.find((r: any) => r.role_code != '0');
        finalRole = nonZero ? parseInt(nonZero.role_code) : 0;
      }

      console.log('Final Role:', finalRole);
      localStorage.setItem('role', finalRole.toString());
      this.router.navigate(['/Dashbord']);
    },
    error: () => {
      Swal.fire('Error', 'Failed to fetch employee details', 'error');
    }
  });
}

  resetForm() {
    this.loginFrom.reset();
  }
}