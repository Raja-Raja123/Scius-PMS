import { Component, Inject, ViewChild } from '@angular/core';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { Router } from '@angular/router';
import {
  FormControl,
  FormGroup,
  Validators,
  FormBuilder,
  ReactiveFormsModule,
  FormArray,
} from '@angular/forms';
import { UserserviceService } from '../userservice.service';
import { first } from 'rxjs';
import Swal from 'sweetalert2';
import { MatTableDataSource } from '@angular/material/table';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { DateAdapter } from '@angular/material/core';
@Component({
  selector: 'app-pmtimesheet',
  templateUrl: './pmtimesheet.component.html',
  styleUrls: ['./pmtimesheet.component.css']
})
export class PmtimesheetComponent {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  filterForm: FormGroup;
  employees: any[] = [];
  timesheetData: any[] = [];
  status: any;
  msg: any;
  validatormsggshow: any;
  verifiedData: any;
  role: any;
  pms: any;
  projects: any;
  today: string = new Date().toISOString().split('T')[0];
  constructor(private fb: FormBuilder, private dataService: UserserviceService) {
    this.filterForm = this.fb.group({
      project_id: ['', Validators.required],
      employee_id: ['', Validators.required],
      start_date: [''],
      end_date: [''],
    });
  }

  ngOnInit(): void {
    this.role = Number(localStorage.getItem('role'));
    // console.log(this.role);
    this.loadEmployees();
    this.fetchProjects();
    this.fetchPMS();
    this.fetchTimesheets();
  }

  loadEmployees() {
    const empid = localStorage.getItem('empid');
    this.dataService.getpmEmployees(empid).subscribe((res: any) => {
      this.employees = res[0];
    });
  }
  fetchProjects() {
    this.dataService.fetchAllprojects().subscribe((res: any) => {
      this.projects = res[0];
      // console.log(this.projects);
    });
  }
  selectedPM: any;
  projectId: any;
  onProjectChange(event: any) {
    this.projectId = event.target.value;

    // Clear fields
    this.filterForm.patchValue({
      employee_id: '',
      end_date: ''
    });
    this.verifiedData = [];

    this.selectedPM = null;  // reset

    if (!this.projectId) return;

    this.dataService.getPMByProject(this.projectId).subscribe((res: any) => {
      if (res[0][0]) {
        const pmId = res[0][0].pm_id;

        this.filterForm.patchValue({ employee_id: pmId });

        // Disable all other PMs
        this.selectedPM = pmId;

      } else {
        Swal.fire({
          icon: 'error',
          title: 'No Project Manager found for this project.',
          toast: true,
          position: 'top-end',
          timer: 3000,
          timerProgressBar: true,
          showConfirmButton: false
        });

        this.filterForm.patchValue({ employee_id: '' });
        this.selectedPM = null;
      }
    });
  }


  fetchPMS() {
    this.dataService.fetchPMS().subscribe((res: any) => {
      this.pms = res[0];
      // console.log(this.pms);
    });
  }
  noDataMessage: string | null = null;
  overallStatus: number = 1;
  overallNote: string = '';
  fetchTimesheets() {
    // if (this.filterForm.invalid) {
    //   Swal.fire({
    //     icon: 'error',
    //     title: 'Please select employee, week end date.',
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

    if (formValues.end_date) {
      const endDate = new Date(formValues.end_date);
      const startDate = new Date(endDate);
      startDate.setDate(endDate.getDate() - 6);
      start_date = startDate.toISOString().split('T')[0];
      end_date = endDate.toISOString().split('T')[0]
    }
    const payload = {
      project_id: formValues.project_id,
      employee_id: formValues.employee_id,
      start_date: start_date,
      end_date: end_date,
      hr_id: localStorage.getItem('empid')
    };

    this.dataService
      .getpmTimesheets(payload.project_id, payload.hr_id, payload.employee_id, payload.start_date, payload.end_date)
      .subscribe((res: any) => {


        if (res[0].verified_data && res[0].verified_data.length > 0) {
          this.verifiedData = res[0].verified_data.map((item: any) => ({
            ...item,
            selected: false,
          }));
        } else {
          this.verifiedData = [];
        }

        if (res[0].not_verified_data && res[0].not_verified_data.length > 0) {
          this.timesheetData = res[0].not_verified_data.map((item: any) => ({
            ...item,
            selected: false,
          }));
          // console.log(this.timesheetData);
        } else {
          this.timesheetData = [];
        }
      });

  }


  toggleSelectAll(event: any) {
    const checked = event.target.checked;
    this.timesheetData.forEach(item => (item.selected = checked));
  }

  getSelectedTaskIds() {
    return this.timesheetData
      .filter(item => item.selected)
      .map(item => item.task_id); // or row_id
  }

  approveWeeklyTimesheet() {


    const selectedTaskIds = this.getSelectedTaskIds();

    if (selectedTaskIds.length === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Please select at least one timesheet row.',
        toast: true,
        position: 'top-end',
        timer: 3000,
        showConfirmButton: false
      });
      return;
    }

    const formValues = this.filterForm.value;

    let start_date = '';
    let end_date = '';

    if (formValues.end_date) {
      const endDate = new Date(formValues.end_date);
      const startDate = new Date(endDate);
      startDate.setDate(endDate.getDate() - 6);
      start_date = startDate.toISOString().split('T')[0];
      end_date = endDate.toISOString().split('T')[0]
    }
    const payload = {
      project_id: formValues.project_id,
      hr_id: localStorage.getItem('empid'),
      pm_id: formValues.employee_id,
      start_date: start_date,
      end_date: end_date,
      status: this.overallStatus,
      note: this.overallNote,
      selected_tasks: selectedTaskIds   // ⬅ ADD THIS
    };

    // this.dataService.approvepmTimesheets(payload).subscribe(...)

    this.dataService.approvepmTimesheets(payload).subscribe(
      (data: any) => {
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
          this.fetchTimesheets();
          // this.filterForm.reset();
          // location.reload();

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
      }
    );

  }

}
