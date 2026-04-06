import { Component, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DateAdapter } from '@angular/material/core';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { UserserviceService } from '../userservice.service';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-create-project',
  templateUrl: './create-project.component.html',
  styleUrls: ['./create-project.component.css']
})
export class CreateProjectComponent {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  message: any;
  EmpForm!: FormGroup;
  status: any;
  msg: any;
  submitted = false;
  validatormsggshow: any;
  visible: boolean = true;
  selectedFileNames: string[] = [];
  selectFile: any;
  databaseDocument: any;
  scopeOfWork: any;
  rapdoc:any;
  organization: any;
  employees: any;
  departments: any;
  clients: any;
  Projecttypes: any;
  project_name: any;
  customerId: any;
  searchKey: string = '';
  role: any;
  filteredEmployees: any[] = [];
  paginatedEmployees: any[] = [];
  pageSize = 10;
  pageIndex = 0;
  length = 0;
  financialYears: string[] = [];
  subdepts: any;
  timelinedoc:any;
  displayedColumns: string[] = [
    'sno',
    'code',
    'name',
    'description',
    'startTime',
    'endTime',
    'status',
    'action',
  ];
  dataSource: any = [];
  constructor(
    private fb: FormBuilder,
    private dataService: UserserviceService,
    private router: Router,
    private dateAdapter: DateAdapter<Date>
  ) {
    this.dateAdapter.setLocale('en-GB');
  }

  ngOnInit() {
    this.role = localStorage.getItem('role');
    this.EmpForm = this.fb.group({
      finyear: [''],
      deptname: ['',[Validators.required]],
      name: ['', [Validators.required]],
      client: ['',[Validators.required]],
      description: [''],
      contvalue: ['', [Validators.required]],
      databaseDocument: [''],
      scopeOfWork: [''],
      startTime: ['', [Validators.required]],
      endTime: ['', [Validators.required]],
      projecttype: [''],
      projectstatus: [''],
      subdept: [''],
      rapDocument:[''],
      timelinedocument:['']
      // assigns: this.fb.array([]),
      // additions: this.fb.array([]),
    });
    this.generateFinancialYears();
    this.fetchProject();
    this.fetchdepartment();
    this.fetchClients();
  }

  onBtnclick() {
    this.visible = !this.visible;
  }
  validateFile(file: File, maxSize: number, allowedTypes: string[]): string | null {
    if (!file) return 'required';
    if (!allowedTypes.includes(file.type)) {
      return 'invalidType';
    }
    if (file.size > maxSize) {
      return 'maxSize';
    }
    return null; // No error
  }
 databaseDocumentupload(event: any): void {
  const file = event.target.files[0];
  const control = this.EmpForm.get('databaseDocument');

  control?.markAsTouched();

  const validationError = this.validateFile(
    file,
    2 * 1024 * 1024,
    ['application/pdf']
  );

  if (validationError) {
    control?.setErrors({ [validationError]: true });
    this.databaseDocument = null;

    event.target.value = null;

    return;
  }

  control?.setErrors(null);
  this.databaseDocument = file;
}

projectDocumentupload(event: any): void {
  const file = event.target.files[0];
  const control = this.EmpForm.get('scopeOfWork');

  control?.markAsTouched();

  const validationError = this.validateFile(
    file,
    2 * 1024 * 1024,
    ['application/pdf']
  );

  if (validationError) {
    control?.setErrors({ [validationError]: true });
    this.scopeOfWork = null;
    event.target.value = null;
    return;
  }

  control?.setErrors(null);
  this.scopeOfWork = file;
}
rapDocumentupload(event: any): void {
  const file = event.target.files[0];
  const control = this.EmpForm.get('rapDocument');

  control?.markAsTouched();

  const validationError = this.validateFile(
    file,
    2 * 1024 * 1024,
    ['application/pdf']
  );

  if (validationError) {
    control?.setErrors({ [validationError]: true });
    this.rapdoc = null;
    event.target.value = null;
    return;
  }

  control?.setErrors(null);
  this.rapdoc = file;
}
timelineDocumentupload(event: any): void {
  const file = event.target.files[0];
  const control = this.EmpForm.get('timelinedocument');

  control?.markAsTouched();

  const validationError = this.validateFile(
    file,
    2 * 1024 * 1024,
    ['application/pdf']
  );

  if (validationError) {
    control?.setErrors({ [validationError]: true });
    this.timelinedoc = null;
    event.target.value = null;
    return;
  }

  control?.setErrors(null);
  this.timelinedoc = file;
}
generateFinancialYears(): void {
  this.financialYears = [];

  const startYear = 2022;
  const endYear = new Date().getFullYear() + 1;

  for (let year = startYear; year <= endYear; year++) {
    const next = (year + 1).toString().slice(-2);
    this.financialYears.push(`${year}-${next}`);
  }
}

  fetchdepartment() {
    this.dataService.fetchDepartmentmaster().subscribe((noticeres) => {
      this.departments = noticeres[0];

    });
  }
  fetchClients() {
    this.dataService.fetchclientmaster().subscribe((noticeres) => {
      this.clients = noticeres[0];

    });
  }
  fetchsubdeptbydept(event: any) {
    // const data = localStorage.getItem('organization');
    this.dataService.fetchsubdeptbydept(event.value).subscribe((noticeres) => {
      this.subdepts = noticeres[0];
      //console.log(this.jjp)
    });
  }


  insertProject() {
    this.submitted = true;
    if (this.EmpForm.invalid) {
      alert('invalid');
      return;
    } else {
      const empid = localStorage.getItem('empid');
      const formData = new FormData();
      if (this.databaseDocument) {
        formData.append('work_load_pdf', this.databaseDocument);
        // debugger;
      }
      if (this.scopeOfWork) {
        formData.append('scope_of_work_pdf', this.scopeOfWork);
      }
      if (this.rapdoc) {
        formData.append('rfp_pdf', this.rapdoc);
      }
        if (this.timelinedoc) {
        formData.append('timeline_pdf', this.timelinedoc);
      }
      const startDate = this.formatDate(this.EmpForm.value.startTime);
      const endDate = this.formatDate(this.EmpForm.value.endTime);
      formData.append('project_name', this.EmpForm.value.name);
      formData.append('financial_year', this.EmpForm.value.finyear);
      formData.append('department_id', this.EmpForm.value.deptname);
      formData.append('subdepartment_id', this.EmpForm.value.subdept || '');
      formData.append('client_id', this.EmpForm.value.client);
      formData.append('description', this.EmpForm.value.description);
      formData.append('contract_value', this.EmpForm.value.contvalue);
      formData.append('contract_start_date', startDate);
      formData.append('contract_end_date', endDate);
      formData.append('project_type', this.EmpForm.value.projecttype);
      // formData.append('project_sts', this.EmpForm.value.projectstatus);
      formData.append('employee_id', empid);
      this.dataService.insertProject(formData).subscribe((data) => {
        this.status = data[0].status;
        this.msg = data[0].message;
        if (this.status == 1) {
          Swal.fire({
            icon: 'success',
            title: this.msg,
            toast: true,
            position: 'top-end',
            timer: 3000,
            timerProgressBar: true,
            showConfirmButton: false
          });
          location.reload();
          // this.EmpForm.reset();
        } else if (this.status == 0) {
          Swal.fire({
            icon: 'error',
            title: this.msg,
            toast: true,
            position: 'top-end',
            timer: 3000,
            timerProgressBar: true,
            showConfirmButton: false
          });
            this.EmpForm.reset();
        } else {
          this.validatormsggshow = data[0].ValidationError;
        }
      });
    }
  }
  projects: any;
  fetchProject() {
    const empid = localStorage.getItem('empid');
    this.dataService.fetchProject(empid).subscribe((noticeres) => {
      this.projects = noticeres[0];
      this.dataSource = noticeres[0];
      this.dataSource = new MatTableDataSource(this.dataSource);
      this.dataSource.paginator = this.paginator;
      this.dataSource.filterPredicate = (data: any, filter: string) => {
        return data.name.toLowerCase().includes(filter);
      };
    });
  }
  applySearchFilter() {
    this.dataSource.filter = this.searchKey.trim().toLowerCase();
  }
  clearSearch() {
    this.searchKey = '';
    this.applySearchFilter();
  }
  applyFilters() {
    // Step 1: Apply search
    const searchLower = this.searchKey.trim().toLowerCase();
    this.filteredEmployees = this.projects.filter(emp => emp.Name?.toLowerCase().includes(searchLower)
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

  formatDate(date: any): string {
    if (!date) return '';
    const d = new Date(date);
    const month = ('0' + (d.getMonth() + 1)).slice(-2); // zero-padded month
    const day = ('0' + d.getDate()).slice(-2); // zero-padded day
    return `${d.getFullYear()}-${month}-${day}`; // YYYY-MM-DD
  }
  // updateProjectStatus(projectId: number, status: number) {
  //   const statusText = status === 1 ? 'Approve' : 'Reject';

  //   Swal.fire({
  //     title: `Are you sure you want to ${statusText.toLowerCase()} this project?`,
  //     icon: 'question',
  //     showCancelButton: true,
  //     confirmButtonText: statusText,
  //     cancelButtonText: 'Cancel'
  //   }).then((result) => {
  //     if (result.isConfirmed) {
  //       const payload = {
  //         id: projectId,
  //         status: status
  //       };

  //       this.dataService.approveProjectmd(payload.id, payload.status).subscribe({
  //         next: (res: any) => {
  //           Swal.fire({
  //             title: `Project ${statusText}d!`,
  //             icon: 'success',
  //             timer: 2000,
  //             showConfirmButton: false
  //           });

  //           // TODO: Refresh the list or update the row locally
  //           this.fetchProject();
  //         },
  //         error: (err) => {
  //           Swal.fire({
  //             title: 'Error',
  //             text: 'Something went wrong while updating the project status.',
  //             icon: 'error'
  //           });
  //           console.error('Status update error:', err);
  //         }
  //       });
  //     }
  //   });
  // }
}
