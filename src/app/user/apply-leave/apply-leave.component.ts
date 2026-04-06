import { Component, Inject, ViewChild } from '@angular/core';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { Router } from '@angular/router';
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
@Component({
  selector: 'app-apply-leave',
  templateUrl: './apply-leave.component.html',
  styleUrls: ['./apply-leave.component.css']
})
export class ApplyLeaveComponent {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  imgUrl = Url.imgUrl;
  message: any;
  EmpForm!: FormGroup;
  selectedFileNames: string[] = [];
  selectFile: any;
  selectFilephoto: any;
  selectFiledocument: any;
  submitted = false;
  showyesdiv = true;
  result: any;
  status: any;
  msg: any;
  validatormsggshow: any;
  visible: boolean = true;
  searchQuery: string = '';
  Leaves: any;
  types: any;
  searchKey: string = '';
  filteredEmployees: any[] = [];
  paginatedEmployees: any[] = [];
  departments: any;
  pageSize = 10;
  pageIndex = 0;
  length = 0;
  today: Date = new Date();

  constructor(
    private fb: FormBuilder,
    private dataService: UserserviceService,
    private router: Router,
    private dateAdapter: DateAdapter<Date>
  ) {
    this.dateAdapter.setLocale('en-GB');
  }
  ngOnInit() {
    this.EmpForm = this.fb.group({
      leaveType: ['', [Validators.required]],
      leaveFrom: ['', [Validators.required]],
      leaveTo: ['', [Validators.required]],
      leaveReason: ['', [Validators.required]],
      doc: [''],
      // halfday: [''],
      // halfdaytype: [''],
    }

    );
    this.dataSource.paginator = this.paginator;
    this.fetchLeave();
    this.fetchLeavetype();
    this.handleHalfDay();
    
  }

  displayedColumns: string[] = [
    'sno',
    'leaveType',
    'leaveFrom',
    'leaveTo',
    'leaveReason',
    'doc',
    'action',
  ];
  dataSource: any = [];
  onBtnclick() {
    this.visible = !this.visible;
  }
  onEmailInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.EmpForm.get('email').setValue(input.value.toLowerCase());
  }
  onFileChange(event: any, controlName: string) {
    const file = event.target.files[0];
    if (file) {
      this.EmpForm.patchValue({
        [controlName]: file,
      });
    }
  }
  show(num: number) {
    if (num == 1) {
      this.showyesdiv = true;
    } else {
      this.showyesdiv = false;
    }
  }

  fetchLeavetype() {
    this.dataService.fetchleaveCategory().subscribe((noticeres) => {
      this.types = noticeres[0];
    });
  }

  handleHalfDay() {
    const halfdayCtrl = this.EmpForm.get('halfday');
    const fromCtrl = this.EmpForm.get('leaveFrom');
    const toCtrl = this.EmpForm.get('leaveTo');
    const halfTypeCtrl = this.EmpForm.get('halfdaytype');

    // When Half Day changes
    halfdayCtrl?.valueChanges.subscribe((val) => {
      if (val === '1') {
        halfTypeCtrl?.setValidators([Validators.required]);

        // copy from-date to to-date
        if (fromCtrl?.value) {
          toCtrl?.setValue(fromCtrl.value);
        }

        toCtrl?.disable();
      } else {
        halfTypeCtrl?.clearValidators();
        halfTypeCtrl?.setValue('');
        toCtrl?.enable();
      }

      halfTypeCtrl?.updateValueAndValidity();
    });

    // When From Date changes → update To Date automatically (half day)
    fromCtrl?.valueChanges.subscribe((fromDate) => {
      if (halfdayCtrl?.value === '1' && fromDate) {
        toCtrl?.setValue(fromDate);
      }
    });
  }

  LeaveDoc(event: any): void {
    this.message = [];
    this.selectedFileNames = [];
    this.selectFilephoto = event.target.files[0];
  }
  empDoc(event: any): void {
    // debugger;
    this.message = [];
    this.selectedFileNames = [];
    this.selectFiledocument = event.target.files[0];
  }
  getInvalidControls() {
    const invalidControls = [];


    Object.keys(this.EmpForm.controls).forEach(controlName => {
      const control = this.EmpForm.get(controlName);
      if (control && control.invalid) {
        invalidControls.push(controlName);
      }
    });

    return invalidControls;
  }
  insertLeave() {
    // this.status = status;
    this.submitted = true;
    const invalidControls = [];
    Object.keys(this.EmpForm.controls).forEach(controlName => {
      const control = this.EmpForm.get(controlName);
      if (control.enabled && control.invalid) {
        invalidControls.push(controlName);
      }
    });

    if (invalidControls.length > 0) {
      alert(invalidControls.join(', ') + " input is invalid!");
      return;
    }
    const startDate = this.formatDate(this.EmpForm.value.leaveFrom);
    const endDate = this.formatDate(this.EmpForm.value.leaveTo);
    const emp = localStorage.getItem('empid');
    const formData = new FormData();

    formData.append('employee_id', emp);
    formData.append('leave_category_id', this.EmpForm.value.leaveType);
    formData.append('halfday', this.EmpForm.value.halfday);
    formData.append('halfday_type', this.EmpForm.value.halfdaytype);
    formData.append('from_date', startDate);
    formData.append('to_date', endDate);
    formData.append('reason', this.EmpForm.value.leaveReason);

    if (this.selectFilephoto) {
      formData.append('attachment', this.selectFilephoto);
    }
    this.dataService.insertLeave(formData).subscribe((data) => {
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
        this.EmpForm.reset();
        this.fetchLeave();
        this.visible = true;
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
        this.EmpForm.reset();
      }
      else {
        this.validatormsggshow = data[0].ValidationError;
        // console.log(this.validatormsggshow)
      }
    });
  }

  private setBackendErrors(errors: any): void {
    Object.keys(errors).forEach((key) => {
      const control = this.EmpForm.get(key);
      if (control) {
        control.setErrors({ backend: errors[key] });
      }
    });
  }
  employees: any;
  leavebalance: any;
  fetchLeave() {
    const emp = localStorage.getItem('empid');
    this.dataService.fetchleave(emp).subscribe((res) => {
      this.Leaves = res[0][0].leave_list;
      this.leavebalance = res[0][0].leave_balance;
      // console.log(this.Leaves);
      this.applyFilters();
      setTimeout(() => {
        this.updatePaginatedData();
      });
    });
  }

  applyFilters() {
    const searchLower = this.searchKey.trim().toLowerCase();

    if (!searchLower) {
      this.filteredEmployees = [...this.Leaves];
    } else {
      this.filteredEmployees = this.Leaves.filter(emp =>
        emp.leave_category_name?.toLowerCase().includes(searchLower) ||
        emp.reason?.toLowerCase().includes(searchLower)
      );
    }

    this.length = this.filteredEmployees.length;
    this.updatePaginatedData();
  }

  updatePaginatedData() {
    const startIndex = this.pageIndex * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedEmployees = this.filteredEmployees.slice(startIndex, endIndex);
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.updatePaginatedData();
  }

  applySearchFilter() {
    this.pageIndex = 0;
    this.applyFilters();
  }

  clearSearch() {
    this.searchKey = '';
    this.applySearchFilter();
  }
  formatDate(date: any): string {
    if (!date) return '';
    const d = new Date(date);
    const month = ('0' + (d.getMonth() + 1)).slice(-2); // zero-padded month
    const day = ('0' + d.getDate()).slice(-2); // zero-padded day
    return `${d.getFullYear()}-${month}-${day}`; // YYYY-MM-DD
  }
}
