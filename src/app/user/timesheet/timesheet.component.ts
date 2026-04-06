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
import { DatePipe } from '@angular/common';

import { DateAdapter } from '@angular/material/core';
@Component({
  selector: 'app-timesheet',
  templateUrl: './timesheet.component.html',
  styleUrls: ['./timesheet.component.css']
})
export class TimesheetComponent {
   @ViewChild(MatPaginator) paginator!: MatPaginator;
  dataSource = new MatTableDataSource<any>([]);

  timesheetForm!: FormGroup;
  projects: any;
  employees: any;
  msg: any;
  status: any;
  validatormsggshow: any;
  timesheets: any;
  showForm = false;
  totalRecords = 0;
  role: any;
  totalProjectHours = 0;
  readonly WORK_DAY_HOURS = 9;
  today: string = new Date().toISOString().split('T')[0];
  displayedColumns: string[] = [];
  empid: any;
  minDate!: string;
  constructor(
    private fb: FormBuilder,
    private dataService: UserserviceService,
    private router: Router,
    private datePipe: DatePipe,
    private dateAdapter: DateAdapter<Date>
  ) {
    this.dateAdapter.setLocale('en-GB');
  }
  ngOnInit(): void {

    this.role = Number(localStorage.getItem('role'));
    this.empid = Number(localStorage.getItem('empid'));

    const min = new Date();
    min.setDate(min.getDate() - 6);
    this.minDate = this.formatLocalDate(min);

    this.initTimesheetForm();   // ✅ here

    this.timesheetForm.get('timesheets')?.valueChanges.subscribe(() => {
      this.calculateProjectTotalHours();
    });

    this.fetchProject();
    this.fetchTimesheets();
    this.fetchEmployees();

    this.selectedDate = new Date();
    this.selectedDate.setHours(0, 0, 0, 0);
  }
  initTimesheetForm() {

    const today = this.formatLocalDate(new Date());

    this.timesheetForm = this.fb.group({
      date: [today, Validators.required],
      timesheets: this.fb.array([this.createTimesheetRow()])
    });

    this.totalProjectHours = 0;
  }

  toggleForm() {
    this.showForm = !this.showForm;
  }

  get timesheetControls() {
    return this.timesheetForm.get('timesheets') as FormArray;
  }
  createTimesheetRow(): FormGroup {
    return this.fb.group({
      project_id: [''],
      assigned_by: [''],
      start_time: ['', Validators.required],
      end_time: ['', Validators.required],
      task_description: ['', Validators.required],
      total_hours: [{ value: '', disabled: true }], // Readonly
      status: [''],
    });

  }
  addRow() {
    this.timesheetControls.push(this.createTimesheetRow());
  }
  removeRow(index: number) {
    this.timesheetControls.removeAt(index);
    this.calculateProjectTotalHours();
  }
  calculateTotalHours(index: number) {
    const row = this.timesheetControls.at(index);
    const startTime = row.get('start_time')?.value;
    const endTime = row.get('end_time')?.value;
    if (startTime && endTime) {
      const start = new Date(`1970-01-01T${startTime}:00`);
      const end = new Date(`1970-01-01T${endTime}:00`);
      const diffMs = end.getTime() - start.getTime();
      if (diffMs > 0) {
        const hours = diffMs / (1000 * 60 * 60);
        row.get('total_hours')?.setValue(hours.toFixed(2));
      } else {
        row.get('total_hours')?.setValue('0');
      }
      this.calculateProjectTotalHours();
    }
  }
  // calculateTotalHours(index: number) {
  //   const row = this.timesheetControls.at(index);
  //   const start = row.get('start_time')?.value;
  //   const end = row.get('end_time')?.value;

  //   if (!start || !end) return;

  //   let [sh, sm] = start.split(':').map(Number);
  //   let [eh, em] = end.split(':').map(Number);

  //   // Convert to minutes
  //   let startMinutes = sh * 60 + sm;
  //   let endMinutes = eh * 60 + em;

  //   // Handle cross session (PM crossing / overnight)
  //   if (endMinutes < startMinutes) {
  //     endMinutes += 24 * 60;
  //   }

  //   const diffMinutes = endMinutes - startMinutes;

  //   const hours = Math.floor(diffMinutes / 60);
  //   const minutes = diffMinutes % 60;

  //   const formatted = `${hours.toString().padStart(2, '0')}:${minutes
  //     .toString()
  //     .padStart(2, '0')}`;

  //   row.get('total_hours')?.setValue(formatted);

  //   this.calculateProjectTotalHours();
  // }


  calculateProjectTotalHours(): void {
    let total = 0;

    this.timesheetControls.controls.forEach((group) => {
      const hours = parseFloat(group.get('total_hours')?.value || 0);
      total += isNaN(hours) ? 0 : hours;
    });

    this.totalProjectHours = total;


    if (this.totalProjectHours > this.WORK_DAY_HOURS) {

      this.calculateProjectTotalHours();
    }
  }

  fetchProject() {
    const empid = localStorage.getItem('empid');
    this.dataService.fetchProjectfortimesheet(empid).subscribe((noticeres) => {
      this.projects = noticeres[0];
      if (this.projects?.length > 0) {
        this.displayedColumns = [
          // 'date',
          'project',
          'task_name',
          'start_time',
          'end_time',
          'total_hours',
          'pmstatus',
          'status',
          // 'action'
        ];
      } else {
        this.displayedColumns = [
          // 'date',
          'project',
          'task_name',
          'start_time',
          'end_time',
          'total_hours',
          'status',
          // 'action'
        ];
      }
    });
  }
  fetchEmployees() {
    this.dataService.fetchEmployeedata().subscribe((res) => {
      this.employees = res[0];
    });
  }
  isTodaySubmissionLocked(): boolean {
    const selectedDate = this.timesheetForm.get('date')?.value;
    if (!selectedDate) return true;

    const now = new Date();
    const selected = new Date(selectedDate);

    const isToday =
      now.getFullYear() === selected.getFullYear() &&
      now.getMonth() === selected.getMonth() &&
      now.getDate() === selected.getDate();

    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const fourPM = 16 * 60;

    return isToday && currentMinutes < fourPM;
  }

  submitTimesheet() {
    const rawDate = this.timesheetForm.value.date;

    const formattedDate = this.datePipe.transform(rawDate, 'dd-MM-yyyy');
    if (this.isTodaySubmissionLocked()) {
      Swal.fire({
        icon: 'warning',
        title: 'Submission Locked',
        text: 'Today’s timesheet can be submitted only after 4:00 PM.'
      });
      return;
    }
    // if (this.totalProjectHours > this.WORK_DAY_HOURS) {
    //   Swal.fire(
    //     'Error!',
    //     'Total working hours cannot exceed 8 hours.',
    //     'error'
    //   );
    //   return;
    // }

    else if (this.totalProjectHours < this.WORK_DAY_HOURS) {
      Swal.fire({
        icon: 'warning',
        title: 'Less working hours',
        text: `You have entered only ${this.totalProjectHours.toFixed(
          2
        )} hours for ${formattedDate}. Do you want to submit anyway?`,
        showCancelButton: true,
        confirmButtonText: 'Yes, Submit',
        cancelButtonText: 'No, Edit'
      }).then((result) => {
        if (result.isConfirmed) {
          this.finalSubmitTimesheet();
        }
      });

      return;
    }
    else {
      Swal.fire({
        icon: 'info',
        title: 'You have completed the working hours',
        text: `You have entered timesheet for ${formattedDate}. Do you want to submit anyway?`,
        showCancelButton: true,
        confirmButtonText: 'Yes, Submit',
        cancelButtonText: 'No, Edit'
      }).then((result) => {
        if (result.isConfirmed) {
          this.finalSubmitTimesheet();
        }
      });

      return;
    }

    // this.finalSubmitTimesheet();
  }

  // finalSubmitTimesheet(leaveHours: number = 0) {
  finalSubmitTimesheet() {


    if (this.timesheetForm.valid) {
      const formValue = this.timesheetForm.getRawValue();
      const empid = localStorage.getItem('empid');
      const formData = new FormData();
      const date = this.formatDate(formValue.date);
      formData.append('employee_id', empid!);
      formData.append('date', date);
      // formData.append('leave_hours', leaveHours.toString());
      formValue.timesheets.forEach((row: any, index: number) => {
        formData.append(`timesheets[${index}][project_id]`, row.project_id || '');
        // formData.append(`timesheets[${index}][assigned_by]`, row.assigned_by || '');
        formData.append(`timesheets[${index}][start_time]`, row.start_time || '');
        formData.append(`timesheets[${index}][end_time]`, row.end_time || '');
        formData.append(`timesheets[${index}][task_description]`, row.task_description || '');
        formData.append(`timesheets[${index}][total_hours]`, row.total_hours || '0');
        // formData.append(`timesheets[${index}][status]`, row.status || '');
      });

      this.dataService.submitTimesheet(formData).subscribe((data) => {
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

          this.showForm = false;

          setTimeout(() => {
            // this.showForm = true;
            this.initTimesheetForm();   // ✅ rebuild fresh form
          });

          this.fetchTimesheets();
        }
        else if (this.status == 0) {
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
    } else {
      Swal.fire('Error!', 'Please fill all required fields.', 'error');
    }
  }

  timesheetDate: any;
  allTimesheets: any[] = [];
  datesWithData: string[] = [];
  dateClass = (date: Date): string => {
    const formatted = this.formatLocalDate(date);

    return this.datesWithData.includes(formatted)
      ? 'has-timesheet'
      : '';
  };

  fetchTimesheets() {
    const empid = localStorage.getItem('empid');

    this.dataService.fetchTimesheet(empid).subscribe((noticeres: any) => {

      if (noticeres && noticeres.length > 0 && Array.isArray(noticeres[0])) {

        const responseData = noticeres[0];

        this.allTimesheets = responseData.flatMap(item =>
          item.tasks.map(task => ({
            ...task,
            date: item.date
          }))
        );
        this.datesWithData = [
          ...new Set(responseData.map((item: any) => item.date))
        ];

        if (!this.selectedDate) {
          this.selectedDate = new Date();
          this.selectedDate.setHours(0, 0, 0, 0);
        }

        this.onDateSelect(this.selectedDate);

        this.dataSource.paginator = this.paginator;

      }
      // else {
      //   this.dataSource.data = [];
      // }
    });
  }

  selectedDate!: Date;

  onDateSelect(date: Date) {
    this.selectedDate = date;

    // console.log(this.selectedDate);

    const selected = this.formatLocalDate(date);

    const filtered = this.allTimesheets.filter(row =>
      row.date === selected
    );

    // console.log(filtered);

    this.dataSource.data = filtered;
    this.dataSource.paginator = this.paginator;
  }

  formatLocalDate(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;

    const year = d.getFullYear();
    const month = ('0' + (d.getMonth() + 1)).slice(-2);
    const day = ('0' + d.getDate()).slice(-2);
    return `${year}-${month}-${day}`;
  }



  formatDate(date: Date): string {
    return this.formatLocalDate(date);
  }



  formatDecimalToTime(decimal: string | number): string {
    if (!decimal) return '00:00';

    const value = Number(decimal);
    const hours = Math.floor(value);
    const minutes = Math.round((value - hours) * 60);

    return `${hours}:${minutes.toString().padStart(2, '0')}`;
  }


  get remainingHours(): number {
    return this.WORK_DAY_HOURS - this.totalProjectHours;
  }

  onProjectChange(index: number) {
    const row = this.timesheetControls.at(index);
    const projectId = row.get('project_id')?.value;

    const assignedByControl = row.get('assigned_by');
    const statusControl = row.get('status');

    if (projectId != 0) {
      // ✅ Keep required validators
      assignedByControl?.setValidators([Validators.required]);
      statusControl?.setValidators([Validators.required]);

      // ✅ Disable both fields
      assignedByControl?.disable();
      statusControl?.disable();
    } else {
      // ✅ Clear validators
      assignedByControl?.clearValidators();
      statusControl?.clearValidators();

      // ✅ Enable fields again
      assignedByControl?.enable();
      statusControl?.enable();

      // ✅ Reset values when switching project
      row.patchValue({ assigned_by: '', status: '' });
    }

    assignedByControl?.updateValueAndValidity();
    statusControl?.updateValueAndValidity();
  }

  showAssignedByColumn(): boolean {
    return this.timesheetControls.controls.some(
      (group) => group.get('project_id')?.value == 0
    );
  }

  showStatusColumn(): boolean {
    return this.timesheetControls.controls.some(
      (group) => group.get('project_id')?.value == 0
    );
  }
deletetimesheet(id: any) {
    if (confirm('Do you want to delete this ?')) {
      // const data = localStorage.getItem('organization');
      this.dataService.deletetimesheet(id).subscribe((data) => {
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
}
