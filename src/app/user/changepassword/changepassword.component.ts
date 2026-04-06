import { Component, Inject, ViewChild } from '@angular/core';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { Router, ActivatedRoute } from '@angular/router';
import {
  FormControl,
  FormGroup,
  Validators,
  FormBuilder,
  ReactiveFormsModule,
  FormArray, AbstractControl, ValidationErrors
} from '@angular/forms';
import { UserserviceService } from '../userservice.service';
import { first } from 'rxjs';
import Swal from 'sweetalert2';
import { MatTableDataSource } from '@angular/material/table';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { DateAdapter } from '@angular/material/core';
import { Workbook } from 'exceljs';
import { Url } from 'src/app/url/url';
import { Location } from '@angular/common';
@Component({
  selector: 'app-changepassword',
  templateUrl: './changepassword.component.html',
  styleUrls: ['./changepassword.component.css']
})
export class ChangepasswordComponent {
  status: any;
  msg: any;
  message: any;
  validatormsggshow: any;
  visible: boolean = true;
  submitted: any;
  selectedFileNames: any;
  file: any;
  EmpForm!: FormGroup;
  organization: any;
  employees: any;
  emp: any;
  editingId: any;
  dataSource: any = [];
  hideCurrentPassword: boolean = true;
  hideNewPassword: boolean = true;
  hideConfirmPassword: boolean = true;
  tempToken: string = '';
  constructor(
    private fb: FormBuilder,
    private dataService: UserserviceService,
    private router: Router,
    private dateAdapter: DateAdapter<Date>
  ) {
    this.dateAdapter.setLocale('en-GB');
  }

  ngOnInit() {
    this.emp = localStorage.getItem('empid');
    this.EmpForm = this.fb.group({
      currpassword: ['', [Validators.required]],
      newpassword: ['', [Validators.required]],
      confirmpassword: ['', Validators.required],
    }
    );
    this.EmpForm.get('newpassword')?.disable();
    this.EmpForm.get('confirmpassword')?.disable();
    this.EmpForm.get('newpassword')?.valueChanges.subscribe(() => {
      this.passwordMatchValidator();
    });
    this.EmpForm.get('confirmpassword')?.valueChanges.subscribe(() => {
      this.passwordMatchValidator();
    });
  }
  onBtnclick() {
    this.visible = !this.visible;
  }
  // passwordMatchValidator(form: FormGroup) {
  //   return form.get('newpassword')?.value === form.get('confirmpassword')?.value ? null : { mismatch: true };
  // }
  passwordMatchValidator(): void {
    const newpassword = this.EmpForm.get('newpassword')?.value;
    const confirmpassword = this.EmpForm.get('confirmpassword')?.value;

    if (newpassword !== confirmpassword) {
      this.EmpForm.get('confirmpassword')?.setErrors({ passwordMatchValidator: true });
    } else {
      this.EmpForm.get('confirmpassword')?.setErrors(null); // Clear the error if they match
    }
  }

  verifyCurrentPassword(): void {
    const currentPassword = this.EmpForm.value.currpassword;
    // this.organization = localStorage.getItem('org');

    this.dataService.verifyCurrentPassword(this.emp, currentPassword).subscribe(
      (data) => {
        this.status = data[0].status;
        if (this.status == 1) {
          this.tempToken = data[0].temp_token;
          this.EmpForm.get('currpassword')?.disable();
          this.EmpForm.get('newpassword')?.enable();
          this.EmpForm.get('confirmpassword')?.enable();
          // Swal.fire('Success', 'Current password verified. You can now set a new password.', 'success');
        } else {
         
          Swal.fire({
            icon: 'error',
            title: 'Current password is incorrect.',
            toast: true,
            position: 'top-end',
            timer: 6000,
            timerProgressBar: true,
            showConfirmButton: false
          });
           this.EmpForm.reset();
        }
      },
      error => {

        Swal.fire({
          icon: 'error',
          title: 'Failed to verify current password.',
          toast: true,
          position: 'top-end',
          timer: 6000,
          timerProgressBar: true,
          showConfirmButton: false
        });
      }
    );
  }
  updatePassword() {
    if (this.EmpForm.invalid) {
      alert('Form is invalid');
      return;
    }


    this.dataService.updatePassword(this.emp, this.EmpForm.value.confirmpassword, this.tempToken).subscribe((data) => {
      this.status = data[0].status;
      this.msg = data[0].message;
      if (this.status == 1) {
         Swal.fire({
          icon: 'success',
          title: this.msg,
          toast: true,
          position: 'top-end',
          timer: 6000,
          timerProgressBar: true,
          showConfirmButton: false
        });
        this.router.navigate(['/Login']);
      
      } else if (this.status == 0) {
         Swal.fire({
          icon: 'error',
          title: this.msg,
          toast: true,
          position: 'top-end',
          timer: 6000,
          timerProgressBar: true,
          showConfirmButton: false
        });
      } else {
        this.validatormsggshow = data[0].ValidationError;
      }
    });

  }
}
