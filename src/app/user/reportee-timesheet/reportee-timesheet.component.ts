import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { UserserviceService } from '../userservice.service';
import Swal from 'sweetalert2';


@Component({
  selector: 'app-reportee-timesheet',
  templateUrl: './reportee-timesheet.component.html',
  styleUrls: ['./reportee-timesheet.component.css']
})
export class ReporteeTimesheetComponent {
  filterForm!: FormGroup;
  allTimesheetData: any[] = [];
  filteredTimesheetData: any[] = [];
  paginatedData: any[] = [];
  projectList: any;
  reportees: any[] = [];
  today: string = new Date().toISOString().split('T')[0];

  pageSize = 10;
  pageIndex = 0;
  length = 0;
  selectedRows: any[] = [];
  status: any;
  msg: any;
  validatormsggshow: any;
  noDataMessage: string | null = null;
  overallStatus: number = 1;
  overallNote: string = '';
  searchText: string = '';
  filteredReportees: any[] = [];
  empid: any;
  constructor(private fb: FormBuilder, private dataService: UserserviceService) { }

  ngOnInit(): void {
    this.empid = localStorage.getItem('empid');
    this.filterForm = this.fb.group({
      employee: new FormControl(null, Validators.required),
      project: [''],
      start_date: [''],
      end_date: ['']
    });

    this.loadreportees();
    this.onFilter();
    this.filterForm.controls['employee'].valueChanges.subscribe(value => {
      const val = typeof value === 'string' ? value.toLowerCase() : '';
      this.filteredReportees = this.reportees.filter(r =>
        r.name.toLowerCase().includes(val) ||
        r.emp_id.toLowerCase().includes(val)
      );
    });
  }
  get employeeControl(): FormControl {
    return this.filterForm.get('employee') as FormControl;
  }

  displayReportee(row: any) {
    return row ? `${row.name} (${row.emp_id})` : '';
  }
  loadreportees() {
    const empid = localStorage.getItem('empid');
    this.dataService.loadreportees(empid).subscribe((res: any) => {
      this.reportees = res[0] || [];
      this.filteredReportees = this.reportees;   // important
    });
  }
  filterReportees() {
    const val = this.searchText.toLowerCase();
    this.filteredReportees = this.reportees.filter(r =>
      r.name.toLowerCase().includes(val) ||
      r.emp_id.toLowerCase().includes(val)
    );
  }

  clearSearch() {
    this.searchText = '';
    this.filteredReportees = this.reportees;
  }

  empwiseproject(event: any) {
    const empId = event.target.value;
    // console.log(empId);
    this.projectList = [];
    this.filterForm.patchValue({ project: '' });

    if (!empId) return;

    this.dataService.getProjectsByEmployee(empId).subscribe({
      next: (res: any) => {
        this.projectList = res[0] || [];
      },
      error: () => {
        // Swal.fire('Error', 'Failed to load projects', 'error');
        Swal.fire({
          icon: 'error',
          title: 'Failed to load projects',
          toast: true,
          position: 'top-end',
          timer: 3000,
          timerProgressBar: true,
          showConfirmButton: false
        });
      }
    });
  }

  onFilter() {
    // const { employee, project, start_date, end_date } = this.filterForm.value;
    // const { employee} = this.filterForm.value;
    // console.log(employee.id);
    // if (!employee) {
    //   Swal.fire({
    //     icon: 'error',
    //     title: 'Please select an employee,start date and end date',
    //     toast: true,
    //     position: 'top-end',
    //     timer: 3000,
    //     timerProgressBar: true,
    //     showConfirmButton: false
    //   });

    //   return;
    // }
    const formValues = this.filterForm.value;
    let start_date = '';
    let end_date = '';
    let employeeId = ''
    if (this.filterForm.value) {
      employeeId =
        formValues.employee && typeof formValues.employee === 'object'
          ? formValues.employee.id
          : '';
      start_date = this.formatDate(this.filterForm.value.start_date);
      end_date = this.formatDate(this.filterForm.value.end_date);
    }

    const payload = {
      emp_id: employeeId,
      rm_id: this.empid,
      start_date: start_date,
      end_date: end_date,

    };

    this.dataService.getreporteeTimesheetData(payload.emp_id, payload.rm_id, payload.start_date, payload.end_date).subscribe({
      next: (res: any) => {
        this.allTimesheetData = res[0] || [];
        this.filteredTimesheetData = [...this.allTimesheetData];
        this.length = this.filteredTimesheetData.length;
        this.pageIndex = 0;
        this.updatePaginatedData();
      },
      error: () => {
        Swal.fire('Error', 'Failed to fetch reportee data.', 'error');
      }
    });
  }
  toggleSelectAll(event: any) {
    const checked = event.target.checked;

    this.paginatedData.forEach(item => (item.selected = checked));
    this.updateSelectedRows();
  }
  onRowSelect() {
    this.updateSelectedRows();
  }

  updateSelectedRows() {
    this.selectedRows = this.filteredTimesheetData.filter(x => x.selected);
  }

  approveSelected() {
    if (this.selectedRows.length === 0) {
      Swal.fire({
        icon: 'error',
        title: 'No timesheets selected!',
        toast: true,
        position: 'top-end',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false
      });
      return;
    }

    const login_id = localStorage.getItem('empid');
    const formValues = this.filterForm.value;
    let start_date = '';
    let end_date = '';
    let employee = ''
    if (this.filterForm.value) {
      employee = this.filterForm.value.employee || '';
      start_date = this.formatDate(this.filterForm.value.start_date);
      end_date = this.formatDate(this.filterForm.value.end_date);
    }
    const payload = this.selectedRows.map(row => ({
      project_id: row.project_id,
      task_id: row.task_id,
      employee_id: row.employee_id,
      rm_id: login_id,
      start_date: start_date,
      end_date: end_date,
      status: this.overallStatus,
      note: this.overallNote
    }));

    this.dataService.approveTimesheetsbyRM(payload).subscribe((data: any) => {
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

        this.filterForm.reset();
        location.reload();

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
    },
      (err) => {
        Swal.fire('Error', 'Something went wrong.', 'error');
      });
  }

  updatePaginatedData() {
    const startIndex = this.pageIndex * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedData = this.filteredTimesheetData.slice(startIndex, endIndex);
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.updatePaginatedData();
  }
  verifyOne(row: any) {
    console.log(row);
    const login_id = localStorage.getItem('empid');

    const payload = {
      id: row.id,
      employee_id: this.filterForm.value.employee,
      approved_by: login_id
    };

    this.dataService.approveTimesheets([payload]).subscribe({
      next: () => {
        Swal.fire('Success', 'Timesheet approved!', 'success');
        this.onFilter();
      }
    });
  }
  formatDate(date: any): string {
    if (!date) return '';
    const d = new Date(date);
    const month = ('0' + (d.getMonth() + 1)).slice(-2); // zero-padded month
    const day = ('0' + d.getDate()).slice(-2); // zero-padded day
    return `${d.getFullYear()}-${month}-${day}`; // YYYY-MM-DD
  }


}
