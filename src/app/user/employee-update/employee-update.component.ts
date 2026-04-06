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
  selector: 'app-employee-update',
  templateUrl: './employee-update.component.html',
  styleUrls: ['./employee-update.component.css']
})
export class EmployeeUpdateComponent {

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
  bloodgrps: any;
  designations: any;
  employeeData: any;
  image: any;
  track: any;
  departments: any;
  grades: any;
  bloodGroups: string[] = [
    'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'
  ];
  constructor(
    private fb: FormBuilder,
    private dataService: UserserviceService,
    private router: Router,
    private dateAdapter: DateAdapter<Date>,
    private route: ActivatedRoute,
    private location: Location
  ) {
    this.dateAdapter.setLocale('en-GB');
  }
  ngOnInit() {
    this.EmpForm = this.fb.group({
      id: [''],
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
      empId: [''],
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
      emp_image: [''],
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
      agencyName: [''],
      includeOrgDetails: [false],
      includeAccountDetails: [false],
      includeEmployeeDocuments: [false],
      reporting_id: ['', [Validators.required]],
      salary_grade: ['', [Validators.required]],
      daily_wages: [''],
      status: ['']
    }

    );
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

    this.fetchdepartment();
    this.fetchEmployeedata();
    const id = this.route.snapshot.params['id'];
    const data = localStorage.getItem('organization');
    this.dataService.fetchEmployeedetails(id).subscribe((noticeres) => {
      const data = noticeres[0][0];
      this.image = data.image;
      this.EmpForm.patchValue({
        id: data.id,
        name: data.name,
        email: data.email,
        mobile: data.mob,
        aadhar_no: data.aadhar_number,
        pancard: data.pancard,
        dob: data.dob,
        doj: data.doj,
        blood_group: data.blood_group,
        address: data.place,
        permanent_address: data.permanent_address,
        employeeType: data.employee_type,
        designation: data.designation,
        department_id: data.department_id,
        subdept: data.subdepartment_id,
        salary_grade: data.salary_grade_id,
        empId: data.emp_id,
        reporting_id: data.reporting_manager_id,
        decided_salary: data.monthly_salary,
        daily_wages: data.daily_wages,
        salary_type: data.salary_type,
        esi: data.esi,
        epf: data.epf,
        accountHolderName: data.accountHolderName,
        accountNumber: data.accountNumber,
        reEnterAccountNumber: data.accountNumber,
        ifscCode: data.ifscCode,
        bankName: data.bankName,
        branch: data.branch,
        trackingStatus: Number(data.trackingStatus),
        trackingDuration: data.trackingDuration,
        status: Number(data.status),

      });

      this.dataService.fetchsubdeptbydept(data.department_id).subscribe((noticeres) => {
        this.designations = noticeres[0];

      });
      this.dataService.getGradesByDepartment(data.department_id).subscribe((noticeres) => {
        this.grades = noticeres[0];

      });
      this.EmpForm.get('accountNumber')?.valueChanges.subscribe(() => {
        this.matchAccountNumber();
      });
      this.EmpForm.get('reEnterAccountNumber')?.valueChanges.subscribe(() => {
        this.matchAccountNumber();
      });
    });

    this.setupFormConditionalValidation();


  }

  setupFormConditionalValidation() {
    // Organizational Details controls
    const orgDetailsControls = [

      'salary_type', 'epf', 'esi', 'agencyName'
    ];

    // Account Details controls
    const accountDetailsControls = [
      'accountHolderName', 'accountNumber',
      'reEnterAccountNumber', 'ifscCode',
      'bankName', 'branch'
    ];

    // Employee Documents controls
    const employeeDocumentsControls = [
      'emp_image', 'emp_doc', 'trackingStatus',
      'trackingDuration', 'aadharCard', 'panCard',
      'bankPassbook', 'photo', 'educationCertificate',
      'courseCertificate', 'aadharFile', 'panFile',
      'bankFile', 'photoFile', 'educationFile', 'courseFile'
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
          if (controlName === 'trackingDuration') {
            control.setValidators([Validators.required]);
          }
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
  matchAccountNumber(): void {
    const accountNumber = this.EmpForm.get('accountNumber')?.value;
    const reEnterAccountNumber = this.EmpForm.get('reEnterAccountNumber')?.value;

    if (accountNumber !== reEnterAccountNumber) {
      this.EmpForm.get('reEnterAccountNumber')?.setErrors({ matchAccountNumber: true });
    } else {
      this.EmpForm.get('reEnterAccountNumber')?.setErrors(null); // Clear the error if they match
    }
  }
  onEmailInput(event: Event): void {
    const input = event.target as HTMLInputElement; // Cast to HTMLInputElement
    this.EmpForm.get('email').setValue(input.value.toLowerCase());
  }
  dataSource: any = [];
  onBtnclick() {
    this.visible = !this.visible;
  }
  show(num: number) {
    if (num == 1) {
      this.showyesdiv = true;
    } else {
      this.showyesdiv = false;
    }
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
  // empImage(event: any): void {
  //   this.message = [];
  //   this.selectedFileNames = [];
  //   this.selectFilephoto = event.target.files[0];
  // }
  onImageSelect(event: any): void {
    const file = event.target.files[0];
    const control = this.EmpForm.get('emp_image');

    control?.markAsTouched();

    const validationError = this.validateFile(
      file,
      1 * 1024 * 1024,
      ['image/png', 'image/jpeg', 'image/jpg']
    );

    if (validationError) {
      control?.setErrors({ [validationError]: true });
      return;
    }

    control?.setErrors(null);
    this.selectFilephoto = file;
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
    console.log()
    if (!allowedTypes.includes(file.type)) {
      return 'invalidType';
    }
    console.log(maxSize);
    if (file.size > maxSize) {
      return 'maxSize';
    }
    return null;
  }

  fetchGrades(event: any) {
    this.dataService.getGradesByDepartment(event.value).subscribe((noticeres) => {
      this.grades = noticeres[0];
    });
  }
  fetchdepartment() {
    // const data = localStorage.getItem('organization');
    this.dataService.fetchDepartmentmaster().subscribe((noticeres) => {
      this.departments = noticeres[0];
      //console.log(this.jjp)
    });
  }
  fetchsubdeptbydept(event: any) {
    // const data = localStorage.getItem('organization');
    this.dataService.fetchsubdeptbydept(event.value).subscribe((noticeres) => {
      this.designations = noticeres[0];
      //console.log(this.jjp)
    });
  }
  updateEmployee() {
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
    formData.append('id', this.EmpForm.value.id);
    formData.append('name', this.EmpForm.value.name);
    formData.append('email', this.EmpForm.value.email);
    formData.append('mob', this.EmpForm.value.mobile || "");
    formData.append('place', this.EmpForm.value.address);
    formData.append('permanent_address', this.EmpForm.value.permanent_address);
    formData.append('dob', dob);
    formData.append('doj', doj);
    formData.append('department_id', this.EmpForm.value.department_id);
    formData.append('subdepartment_id', this.EmpForm.value.subdept || "");
    formData.append('designation', this.EmpForm.value.designation);
    formData.append('aadhar_number', this.EmpForm.value.aadhar_no || "");
    formData.append('pancard', this.EmpForm.value.pancard);
    formData.append('employee_type', this.EmpForm.value.employeeType);
    formData.append('salary_grade_id', this.EmpForm.value.salary_grade);
    formData.append('monthly_salary', this.EmpForm.value.decided_salary || "");
    formData.append('daily_wages', this.EmpForm.value.daily_wages);
    formData.append('reporting_id', this.EmpForm.value.reporting_id || "");
    formData.append('emp_id', this.EmpForm.value.empId);
    formData.append('blood_group', this.EmpForm.value.blood_group);
    formData.append('status', this.EmpForm.value.status);
    if (this.EmpForm.value.includeOrgDetails) {
      formData.append('salary_type', this.EmpForm.value.salary_type);
      formData.append('epf', this.EmpForm.value.epf);
      formData.append('esi', this.EmpForm.value.esi);
      formData.append('agencyName', this.EmpForm.value.agencyName);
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
    this.dataService.updateEmployee(formData).subscribe((data) => {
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

      }
      else {
        this.validatormsggshow = data[0].ValidationError;
        // console.log(this.validatormsggshow)
      }
    });
  }

  employees: any;
  fetchEmployeedata() {
    this.dataService.fetchEmployeedata().subscribe((res) => {
      this.employees = res[0] || [];

    });
  }

  goBack(): void {
    this.location.back();
  }
  formatDate(date: any): string {
    if (!date) return '';
    const d = new Date(date);
    const month = ('0' + (d.getMonth() + 1)).slice(-2); // zero-padded month
    const day = ('0' + d.getDate()).slice(-2); // zero-padded day
    return `${d.getFullYear()}-${month}-${day}`; // YYYY-MM-DD
  }
}
