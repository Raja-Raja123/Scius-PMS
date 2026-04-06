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
  selector: 'app-employee-register',
  templateUrl: './employee-register.component.html',
  styleUrls: ['./employee-register.component.css']
})
export class EmployeeRegisterComponent {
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
  organization: any;
  bloodGroups: string[] = [
    'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'
  ];
  designations: any;
  grades: any;
  searchKey: string = '';
  filteredEmployees: any[] = [];
  paginatedEmployees: any[] = [];
  departments: any;
  pageSize = 10;
  pageIndex = 0;
  length = 0;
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
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email, this.lowercaseEmailValidator()]],
      mobile: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      department_id: ['', [Validators.required]],
      subdept: [''],
      dob: [''],
      doj: [''],
      blood_group: [''],
      address: [''],
      permanent_address: [''],
      aadhar_no: [''],
      pancard: [''],
      employeeType: [''],
      empId: ['',[Validators.required]],
      designation: ['', [Validators.required]],
      salary_type: ['', [Validators.required]],
      decided_salary: [''],
      epf: [''],
      esi: [''],
      officebranch: [''],
      accountHolderName: [''],
      accountNumber: ['', Validators.required],
      reEnterAccountNumber: ['', [Validators.required]],
      ifscCode: ['', [Validators.required, this.ifscCodeValidator()]],
      bankName: [''],
      branch: [''],
      image: [''],
      emp_doc: [''],
      trackingStatus: [''],
      trackingDuration: [''],
      aadharCard: [false], // Checkbox control
      panCard: [false],
      bankPassbook: [false],
      photo: [false],
      // pan: [''],
      // agencyAdd:[''],
      // agencyNumber:[''],
      // agencyName: [''],
      includeOrgDetails: [false],
      includeAccountDetails: [false],
      includeEmployeeDocuments: [false],
      reporting_id: ['', [Validators.required]],
      salary_grade: ['', [Validators.required]],
      daily_wages: [''],
    }

    );

    this.dataSource.paginator = this.paginator;
    this.setupFormConditionalValidation();

    this.fetchEmployeedata();

    this.fetchdepartment();
    this.EmpForm.get('accountNumber')?.valueChanges.subscribe(() => {
      this.matchAccountNumber();
    });
    this.EmpForm.get('reEnterAccountNumber')?.valueChanges.subscribe(() => {
      this.matchAccountNumber();
    });
    this.EmpForm.get('decided_salary')?.valueChanges.subscribe((monthlySalary: number) => {
      if (monthlySalary && monthlySalary > 0) {
        const dailySalary = (monthlySalary / 30) * 1.2;

        this.EmpForm.patchValue({
          daily_wages: dailySalary.toFixed(2) // keeping 2 decimal places
        });
      } else {

        this.EmpForm.patchValue({ daily_wages: '' });
      }
    });

  }

  setupFormConditionalValidation() {
    // Organizational Details controls
    const orgDetailsControls = [

      'salary_type', 'epf', 'esi'
    ];

    // Account Details controls
    const accountDetailsControls = [
      'accountHolderName', 'accountNumber',
      'reEnterAccountNumber', 'ifscCode',
      'bankName', 'branch'
    ];

    // Employee Documents controls
    const employeeDocumentsControls = [
      'image', 'emp_doc', 'trackingStatus',
      'trackingDuration', 
      // 'aadharCard', 'panCard',
      // 'bankPassbook', 'photo', 'educationCertificate',
      // 'courseCertificate', 'aadharFile', 'panFile',
      // 'bankFile', 'photoFile', 'educationFile', 'courseFile'
    ];

    // Watch checkbox changes and enable/disable sections
    this.EmpForm.get('includeOrgDetails').valueChanges.subscribe(include => {
      orgDetailsControls.forEach(controlName => {
        const control = this.EmpForm.get(controlName);
        if (include) {
          control.enable();
          if (controlName === 'salary_type') {
            control.setValidators([Validators.required]);
          }
        } else {
          control.disable();
          control.clearValidators();
        }
        control.updateValueAndValidity();
      });
    });

    // Repeat for other sections
    this.EmpForm.get('includeAccountDetails').valueChanges.subscribe(include => {
      accountDetailsControls.forEach(controlName => {
        const control = this.EmpForm.get(controlName);
        if (include) {
          control.enable();
          if (controlName === 'accountNumber' || controlName === 'reEnterAccountNumber' ||
            controlName === 'ifscCode') {
            control.setValidators([Validators.required]);
          }
          if (controlName === 'ifscCode') {
            control.setValidators([Validators.required, this.ifscCodeValidator()]);
          }
        } else {
          control.disable();
          control.clearValidators();
        }
        control.updateValueAndValidity();
      });
    });

    this.EmpForm.get('includeEmployeeDocuments').valueChanges.subscribe(include => {
      employeeDocumentsControls.forEach(controlName => {
        const control = this.EmpForm.get(controlName);
        if (include) {
          control.enable();
        } else {
          control.disable();
          control.clearValidators();
        }
        control.updateValueAndValidity();
      });
    });

    // Initial state - disable all optional sections
    this.EmpForm.get('includeOrgDetails').setValue(false, { emitEvent: true });
    this.EmpForm.get('includeAccountDetails').setValue(false, { emitEvent: true });
    this.EmpForm.get('includeEmployeeDocuments').setValue(false, { emitEvent: true });
  }

  private lowercaseEmailValidator() {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      return value && value !== value.toLowerCase() ? { lowercase: true } : null;
    };
  }
  private ifscCodeValidator() {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      const regex = /^[A-Z]{4}[0-9A-Z]{7}$/; // First 4 letters followed by 7 alphanumeric characters
      return value && !regex.test(value) ? { invalidIfscCode: true } : null;
    };
  }
  displayedColumns: string[] = [
    'sno',
    'name',
    'mobile',
    'email',
    'address',
    // 'empid', 
    'designation',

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
  matchAccountNumber(): void {
    const accountNumber = this.EmpForm.get('accountNumber')?.value;
    const reEnterAccountNumber = this.EmpForm.get('reEnterAccountNumber')?.value;

    if (accountNumber !== reEnterAccountNumber) {
      this.EmpForm.get('reEnterAccountNumber')?.setErrors({ matchAccountNumber: true });
    } else {
      this.EmpForm.get('reEnterAccountNumber')?.setErrors(null); // Clear the error if they match
    }
  }

  fetchdepartment() {
    this.dataService.fetchDepartmentmaster().subscribe((noticeres) => {
      this.departments = noticeres[0];
    });
  }

  fetchsubdeptbydept(event: any) {
    this.dataService.fetchsubdeptbydept(event.value).subscribe((noticeres) => {
      this.designations = noticeres[0];
    });
  }
  fetchGrades(event: any) {
    this.dataService.getGradesByDepartment(event.value).subscribe((noticeres) => {
      this.grades = noticeres[0];
    });
  }
  onSalaryGradeChange(event: any) {
    const gradeId = event.value;
    const departmentId = this.EmpForm.value.department_id;

    if (!departmentId) {
      Swal.fire("Select Department first!", "", "warning");
      return;
    }

    this.dataService.getSalaryByDeptAndGrade(departmentId, gradeId).subscribe((res) => {
      if (res && res[0]) {
        const salary = res[0].max_salary;

        this.EmpForm.patchValue({
          decided_salary: salary
        });
        const dailyWages = (salary / 30) * 1.2;

        this.EmpForm.patchValue({
          daily_wages: dailyWages.toFixed(2)
        });
      }
    });
  }

  empImage(event: any): void {
    this.message = [];
    this.selectedFileNames = [];
    this.selectFilephoto = event.target.files[0];
  }
  empDoc(event: any): void {

    const file = event.target.files[0];
    const control = this.EmpForm.get('emp_doc');

    control?.markAsTouched();
    const validationError = this.validateFile(file, 2 * 1024 * 1024, ['application/pdf']);
    if (validationError) {
      control?.setErrors({ [validationError]: true });
      return;
    }
    control?.setErrors(null);
    this.selectFiledocument = file;
  }
  validateFile(file: File, maxSize: number, allowedTypes: string[]): string | null {
    if (!file) return 'required';
    if (!allowedTypes.includes(file.type)) {
      return 'invalidType';
    }
    if (file.size > maxSize) {
      return 'maxSize';
    }
    return null;
  }
  getInvalidControls() {
    const invalidControls = [];

    // Iterate over each control in the form
    Object.keys(this.EmpForm.controls).forEach(controlName => {
      const control = this.EmpForm.get(controlName);
      if (control && control.invalid) {
        invalidControls.push(controlName);
      }
    });

    return invalidControls;
  }
  insertEmployee() {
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
    const formData = new FormData();
    const dob = this.formatDate(this.EmpForm.value.dob);
    const doj = this.formatDate(this.EmpForm.value.doj);

    formData.append('name', this.EmpForm.value.name);
    formData.append('email', this.EmpForm.value.email);
    formData.append('mob', this.EmpForm.value.mobile);
    formData.append('dob', dob);
    formData.append('doj', doj);
    formData.append('place', this.EmpForm.value.address);
    formData.append('department_id', this.EmpForm.value.department_id);
    formData.append('subdepartment_id	', this.EmpForm.value.subdept);
    formData.append('designation', this.EmpForm.value.designation);
    formData.append('aadhar_number', this.EmpForm.value.aadhar_no);
    formData.append('pancard', this.EmpForm.value.pancard);
    formData.append('employee_type', this.EmpForm.value.employeeType);
    formData.append('salary_grade_id', this.EmpForm.value.salary_grade);
    formData.append('monthly_salary', this.EmpForm.value.decided_salary);
    formData.append('daily_wages', this.EmpForm.value.daily_wages);
    formData.append('emp_id', this.EmpForm.value.empId);
    formData.append('reporting_id', this.EmpForm.value.reporting_id);
    formData.append('blood_group', this.EmpForm.value.blood_group);
    if (this.EmpForm.value.includeOrgDetails) {

      formData.append('epf', this.EmpForm.value.epf);
      formData.append('esi', this.EmpForm.value.esi);
      // formData.append('agencyName', this.EmpForm.value.agencyName);
      formData.append('includeOrgDetails', this.EmpForm.value.includeOrgDetails);
    }

    if (this.EmpForm.value.includeAccountDetails) {
      formData.append('accountHolderName', this.EmpForm.value.accountHolderName);
      formData.append('accountNumber', this.EmpForm.value.accountNumber);
      formData.append('ifscCode', this.EmpForm.value.ifscCode);
      formData.append('bankName', this.EmpForm.value.bankName);
      formData.append('branch', this.EmpForm.value.branch);
      formData.append('includeAccountDetails', this.EmpForm.value.includeAccountDetails);
    }

    if (this.EmpForm.value.includeEmployeeDocuments) {
      if (this.selectFilephoto) {
        formData.append('image', this.selectFilephoto);
      }
      if (this.selectFiledocument) {
        formData.append('emp_doc', this.selectFiledocument);
      }
      formData.append('trackingStatus', this.EmpForm.value.trackingStatus);
      formData.append('trackingDuration', this.EmpForm.value.trackingDuration);
      formData.append('includeEmployeeDocuments', this.EmpForm.value.includeEmployeeDocuments);
    }

    this.dataService.insertEmployee(formData).subscribe((data) => {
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
        this.visible = true;
        this.fetchEmployeedata();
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
  fetchEmployeedata() {
    this.dataService.fetchEmployeedata().subscribe((res) => {
      this.employees = res[0] || [];
      this.applyFilters();
      setTimeout(() => {
        this.updatePaginatedData();
      });
    });
  }

  applyFilters() {
    // Step 1: Apply search
    const searchLower = this.searchKey.trim().toLowerCase();
    this.filteredEmployees = this.employees.filter(emp =>
      emp.name?.toLowerCase().includes(searchLower)
    );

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
