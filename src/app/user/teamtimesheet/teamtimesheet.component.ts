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
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
@Component({
  selector: 'app-teamtimesheet',
  templateUrl: './teamtimesheet.component.html',
  styleUrls: ['./teamtimesheet.component.css']
})
export class TeamtimesheetComponent {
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
  employeeControl = new FormControl('');
  filteredEmployees$: any;
  empid: any;
  todayDate = new Date();   // for datepicker max

  constructor(private fb: FormBuilder, private dataService: UserserviceService) {
    this.filterForm = this.fb.group({
      project_id: ['', Validators.required],
      employee_id: ['', Validators.required],
      start_date: [''],
      end_date: ['']
    });
  }

  ngOnInit(): void {
    this.role = Number(localStorage.getItem('role'));
    this.empid = Number(localStorage.getItem('empid'));
    // console.log(this.role);
    this.fetchTimesheets();
    this.fetchProjectsPM();
  }

  // onProjectChange(event: any) {
  //   const empid = Number(localStorage.getItem('empid'));
  //   const projectId = event.target.value;
  //   this.dataService.getprojectEmployees(projectId).subscribe((res: any) => {
  //     if (res && res[0]) {
  //       this.employees = res[0].filter((emp: any) => emp.id !== empid);
  //     } else {
  //       this.employees = [];
  //     }
  //   });
  // }
  filteredEmployees: any[] = [];

  onProjectChange(projectId: number) {
    const empid = Number(localStorage.getItem('empid'));
    this.filterForm.patchValue({
      employee_id: '',
      end_date: ''
    });
    this.verifiedData = [];
    this.dataService.getprojectEmployees(projectId).subscribe((res: any) => {
      if (res && res[0]) {
        this.employees = res[0].filter((emp: any) => emp.id !== empid);
      } else {
        this.employees = [];
      }

      this.filteredEmployees$ = this.employeeControl.valueChanges.pipe(
        startWith(''),
        map((value: any) => this.convertValueToName(value)),
        map((name: string) =>
          name ? this._filterEmployee(name) : this.employees.slice()
        )
      );
    });
  }
  private convertValueToName(value: any): string {
    if (!value) return '';

    if (typeof value === 'string') {
      return value;
    }

    if (typeof value === 'number') {
      const emp = this.employees.find((e: any) => e.id === value);
      return emp ? emp.name : '';
    }

    if (typeof value === 'object' && value.name) {
      return value.name;
    }

    return '';
  }

  private _filterEmployee(value: string): any[] {
    const filterValue = value.toLowerCase();

    return this.employees.filter((emp: any) =>
      emp.name.toLowerCase().includes(filterValue)
    );
  }

  displayEmployee(employee: any): string {
    return employee ? employee.name : '';
  }

  onEmployeeSelected(emp: any) {
    this.filterForm.patchValue({
      employee_id: emp.id   // ✅ only ID goes to form
    });
  }


  // fetchPMS() {
  //   this.dataService.fetchPMS().subscribe((res: any) => {
  //     this.pms = res[0];
  //   });
  // }
  fetchProjectsPM() {
    const empid = localStorage.getItem('empid');
    this.dataService.fetchProjectsPM(empid).subscribe((res: any) => {
      this.projects = res[0];
    });
  }
  noDataMessage: string | null = null;
  overallStatus: number = 1;
  overallNote: string = '';
  fetchTimesheets() {

    const formValues = this.filterForm.value;
    let startDate = '';
    let endDate = '';
    if (formValues.end_date) {
      const endDateObj = this.createLocalDate(formValues.end_date);
      const startDateObj = new Date(endDateObj);
      startDateObj.setDate(endDateObj.getDate() - 6);
      startDate = this.formatDate(startDateObj);
      endDate = this.formatDate(endDateObj);
    }
    const payload = {
      project_id: formValues.project_id || '',
      employee_id: formValues.employee_id || '',
      start_date: startDate,
      end_date: endDate,
      pm_id: localStorage.getItem('empid')
    };



    this.dataService
      .getTimesheets(payload.project_id, payload.pm_id, payload.employee_id, payload.start_date, payload.end_date)
      .subscribe((res: any) => {


        if (res[0].verified_data && res[0].verified_data?.length > 0) {
          this.verifiedData = res[0].verified_data.map((item: any) => ({
            ...item,
            selected: false,
          }));

        } else {
          this.verifiedData = [];
        }


        if (res[0].not_verified_data && res[0].not_verified_data?.length > 0) {
          this.timesheetData = res[0].not_verified_data.map((item: any) => ({
            ...item,
            selected: false,
          }));
          console.log(this.timesheetData)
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
    let startDate = '';
    let endDate = '';
    if (formValues.end_date) {
      const endDateObj = this.createLocalDate(formValues.end_date);
      const startDateObj = new Date(endDateObj);
      startDateObj.setDate(endDateObj.getDate() - 6);
      startDate = this.formatDate(startDateObj);
      endDate = this.formatDate(endDateObj);
    }

    const payload = {
      project_id: formValues.project_id,

      pm_id: localStorage.getItem('empid'),
      employee_id: formValues.employee_id,
      start_date: startDate,
      end_date: endDate,
      status: this.overallStatus,
      note: this.overallNote,
      selected_tasks: selectedTaskIds   
    };

    this.dataService.approveTimesheets(payload).subscribe(
      (data: any) => {
        this.status = data[0].status;
        this.msg = data[0].message;

        if (this.status == 1) {

          Swal.fire({
            icon: 'success',
            title: 'PM approval successful',
            toast: true,
            position: 'top-end',
            timer: 6000,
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
  formatDate(date: any): string {
    if (!date) return '';
    const d = new Date(date);
    const month = ('0' + (d.getMonth() + 1)).slice(-2); // zero-padded month
    const day = ('0' + d.getDate()).slice(-2); // zero-padded day
    return `${d.getFullYear()}-${month}-${day}`; // YYYY-MM-DD
  }
  createLocalDate(d: string | Date): Date {
    const date = new Date(d);
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

}
