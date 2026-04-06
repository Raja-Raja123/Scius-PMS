import { Component, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DateAdapter } from '@angular/material/core';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { Router, ActivatedRoute } from '@angular/router';
import { UserserviceService } from '../userservice.service';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-update-project',
  templateUrl: './update-project.component.html',
  styleUrls: ['./update-project.component.css']
})
export class UpdateProjectComponent {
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
  projectData: any;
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
  editIndex: number | null = null;
  timelinedoc: any;
  rapdoc: any;
  constructor(
    private fb: FormBuilder,
    private dataService: UserserviceService,
    private router: Router,
    private route: ActivatedRoute,
    private dateAdapter: DateAdapter<Date>
  ) {
    this.dateAdapter.setLocale('en-GB');
  }

  ngOnInit() {
    this.role = localStorage.getItem('role');
    this.EmpForm = this.fb.group({
      id: [''],
      finyear: [''],
      deptname: [''],
      name: ['', [Validators.required]],
      client: ['',],
      description: [''],
      contvalue: ['', [Validators.required]],
      databaseDocument: [''],
      scopeOfWork: [''],
      startTime: ['', [Validators.required]],
      endTime: ['', [Validators.required]],
      projecttype: [''],
      projectstatus: [''],
      subdept: [''],
      status: [''],
      rapDocument: [''],
      timelinedocument: ['']
    });
    this.generateFinancialYears();
    this.fetchProjectDetails();
    this.fetchdepartment();
    this.fetchClients();
    this.fetchEstimationdata();
    this.fetchDeliverableddata();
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
    return null;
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

    this.dataService.fetchsubdeptbydept(event.value).subscribe((noticeres) => {
      this.subdepts = noticeres[0];

    });
  }
  fetchProjectDetails() {
    const id = this.route.snapshot.params['id'];
    const empid = localStorage.getItem('empid');
    this.dataService.fetchProjectbyId(id, empid).subscribe((noticeres) => {
      this.projectData = noticeres[0][0];
      // this.teamMembers = noticeres[0].team || [];
      // this.projectTasks = noticeres[0].tasks || [];
      this.contractcost = this.projectData.contract_value;
      // this.projectEndDate = this.projectData?.contract_end_date;
      this.EmpForm.patchValue({
        id: this.projectData.id,
        finyear: this.projectData.financial_year,
        deptname: this.projectData.department_id,
        subdept: this.projectData.subdepartment_id,
        name: this.projectData.project_name,
        client: this.projectData.client_id,
        description: this.projectData.description,
        contvalue: this.projectData.contract_value,
        startTime: this.projectData.contract_start_date,
        endTime: this.projectData.contract_end_date,
        projecttype: this.projectData.project_type,
        databaseDocument: this.projectData.work_load_pdf,
        scopeOfWork: this.projectData.scope_of_work_pdf,
        rapDocument: this.projectData.rfp_pdf,
        timelinedocument: this.projectData.timeline_pdf,
        status: this.projectData.status,
      });

      // Optional: trigger sub-department fetch if needed
      if (this.projectData.department_id) {
        this.fetchsubdeptbydept({ value: this.projectData.department_id });
      }


      // this.deliverableForm.get('PMendDate')?.valueChanges.subscribe((selectedEndDate: Date) => {
      //   if (selectedEndDate && this.projectEndDate && selectedEndDate > this.projectEndDate) {
      //     this.deliverableForm.get('PMendDate')?.setErrors({ invalidEndDate: true });
      //   } else {
      //     const control = this.deliverableForm.get('PMendDate');
      //     if (control?.hasError('invalidEndDate')) {
      //       control.setErrors(null);
      //     }
      //   }
      // });
      // this.addRow();
    });
  }

  updateProject() {
    const id = this.route.snapshot.params['id'];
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
      formData.append('id', this.EmpForm.value.id);
      formData.append('project_name', this.EmpForm.value.name);
      formData.append('financial_year', this.EmpForm.value.finyear);
      formData.append('department_id', this.EmpForm.value.deptname);
      formData.append('subdepartment_id', this.EmpForm.value.subdept || "");
      formData.append('client_id', this.EmpForm.value.client);
      formData.append('description', this.EmpForm.value.description);
      formData.append('contract_value', this.EmpForm.value.contvalue);
      formData.append('contract_start_date', startDate);
      formData.append('contract_end_date', endDate);
      formData.append('project_type', this.EmpForm.value.projecttype);
      formData.append('status', this.EmpForm.value.status);
      formData.append('employee_id', empid);
      this.dataService.updateProject(formData).subscribe((data) => {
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
          this.router.navigate(['/Projectdetails/' + id])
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
  Deliverableddata: any;
  fetchDeliverableddata() {
    const id = this.route.snapshot.params['id'];
    this.dataService.fetchDeliverablesdata(id).subscribe((noticeres) => {
      this.Deliverableddata = noticeres[0];

    });
  }
  editRow(index: number) {
    this.editIndex = index;
    // Copy current status for editing
    this.Deliverableddata[index].newStatus = this.Deliverableddata[index].status;
  }

  cancelEdit() {
    this.editIndex = null;
  }

  saveStatus(row: any, index: number) {
    // console.log(row);
    const updatedStatus = row.newStatus;

    this.dataService.updateMilestone(row.project_id, row.milestone_index, updatedStatus).subscribe({
      next: (res) => {
        // Update local data
        this.Deliverableddata[index].status = updatedStatus;
        this.editIndex = null;
        Swal.fire('Success', 'Milestone status updated successfully!', 'success');
      },
      error: (err) => {
        Swal.fire('Error', 'Failed to update status', 'error');
      },
    });
  }
  estimationData: any;
  notes: any;
  grandtotal: any;
  budgetstatus: any;
  overhead: any;
  profit: any;
  totalprojectcost: any;
  contractcost: any;
  fetchEstimationdata() {
    const id = this.route.snapshot.params['id'];
    this.dataService.fetchEstimationdata(id).subscribe((noticeres) => {
      this.estimationData = noticeres[0];
      this.grandtotal = this.estimationData[0].grand_total;
      this.overhead = this.estimationData[0].overhead_cost;
      this.notes = this.estimationData[0].notes;
      this.budgetstatus = this.estimationData[0].status;
      this.totalprojectcost = Number(this.grandtotal) + Number(this.overhead);
      this.profit = Number(this.contractcost) - Number(this.totalprojectcost);
    });
  }
}
