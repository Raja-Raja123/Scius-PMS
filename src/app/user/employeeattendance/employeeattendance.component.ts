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
  selector: 'app-employeeattendance',
  templateUrl: './employeeattendance.component.html',
  styleUrls: ['./employeeattendance.component.css']
})
export class EmployeeattendanceComponent {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  searchKey: string = '';
  financialYears: any;
  filteredAttendance: any[] = [];
  paginatedEmployees: any[] = [];
  pageSize = 20;
  pageIndex = 0;
  length = 0;
  filterForm!: FormGroup;
  attendance: any;
  selectedYear: any;
  selectedDepartment: string = '';
  selectedSubDepartment: string = '';
  selectedToDate: Date | null = null;
  selectedfromDate: Date | null = null;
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
  months = [
    { name: 'January', value: 1 },
    { name: 'February', value: 2 },
    { name: 'March', value: 3 },
    { name: 'April', value: 4 },
    { name: 'May', value: 5 },
    { name: 'June', value: 6 },
    { name: 'July', value: 7 },
    { name: 'August', value: 8 },
    { name: 'September', value: 9 },
    { name: 'October', value: 10 },
    { name: 'November', value: 11 },
    { name: 'December', value: 12 },
  ];

  selectedMonth: number = new Date().getMonth() + 1;
  constructor(
    private fb: FormBuilder,
    private dataService: UserserviceService,
    private router: Router,
    private dateAdapter: DateAdapter<Date>
  ) {
    this.dateAdapter.setLocale('en-GB');
  }

  ngOnInit() {
    this.selectedYear = this.getCurrentYear();
    this.generateYears();
    this.fetchAttendance();
    this.fetchallEmployees();

  }
  onMonthChange(event: any) {
    const month = +event.target.value;
    this.selectedMonth = month;
    this.pageIndex = 0;
    this.fetchAttendance();
  }
  onYearSelect() {
    this.fetchAttendance();
  }
  employees: any;
  employeeSearch = '';
  filteredEmployees: any[] = [];
  selectedEmployeeId: any = '';
  employeeControl = new FormControl('');


  fetchallEmployees() {
    //  alert("hii");
    this.dataService.fetchallEmployees(this.selectedDepartment, this.selectedSubDepartment,).subscribe(res => {
      this.employees = res[0];
      this.filteredEmployees = this.employees;
      // console.log(this.filteredEmployees);
      this.employeeControl.valueChanges.subscribe(value => {
        this.filterEmployee(value);
      });
      this.employeeControl.valueChanges.subscribe(value => {
        if (!value || typeof value === 'string') {

          this.selectedEmployeeId = '';
        }
        this.filterEmployee(value);
      });
    });
  }

  filterEmployee(value: any): void {
    const filterValue =
      typeof value === 'string'
        ? value.toLowerCase()
        : value?.name?.toLowerCase() || '';

    this.filteredEmployees = this.employees.filter(emp =>
      emp.name.toLowerCase().includes(filterValue) ||
      emp.emp_id.toLowerCase().includes(filterValue)
    );
  }

  onEmployeeSelected(emp: any) {
    this.selectedEmployeeId = emp.id;
  }
  displayEmployee(emp: any): string {
    return emp ? `${emp.name} (${emp.emp_id})` : '';
  }
  formatDate(date: any): string {
    if (!date) return '';
    const d = new Date(date);
    const month = ('0' + (d.getMonth() + 1)).slice(-2);
    const day = ('0' + d.getDate()).slice(-2);
    return `${d.getFullYear()}-${month}-${day}`;
  }
  fetchAttendance() {


    const formattedfromDate = this.selectedfromDate
      ? this.formatDate(this.selectedfromDate)
      : '';
    const formattedToDate = this.selectedToDate
      ? this.formatDate(this.selectedToDate)
      : '';
    //    const fromDate = this.formatDate(this.filterForm.value.fromDate);
    // const toDate = this.formatDate(this.filterForm.value.toDate);

    const payload = {
      employee_id: this.selectedEmployeeId,
      year: this.selectedYear,
      month: this.selectedMonth,
      fromDate: formattedfromDate,
      toDate: formattedToDate,


    };
    this.dataService.fetchallAttendance(payload.employee_id, payload.year, payload.month, payload.fromDate, payload.toDate).subscribe(res => {
      this.attendance = res[0] || [];

      this.attendance.forEach((record: any) => {
        record.totalHours = this.calculateDuration(
          record.signIn,
          record.signout
        );
      });

      this.filteredAttendance = [...this.attendance];
      this.length = this.filteredAttendance.length;
      this.pageIndex = 0;

      this.updatePaginatedData();
    });
  }
  getCurrentYear(): number {
    return new Date().getFullYear();
  }


  generateYears(): void {
    this.financialYears = [];

    const startYear = 2023;
    const endYear = new Date().getFullYear() + 1;

    for (let year = startYear; year <= endYear; year++) {
      this.financialYears.push(year);
    }
  }
  calculateDuration(signIn: string, signout: string): string {
    if (!signIn || !signout) return 'N/A';

    const signInDate = new Date(signIn);
    const signoutDate = new Date(signout);

    let diff = signoutDate.getTime() - signInDate.getTime();

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    return `${hours}h ${minutes}m ${seconds}s`;
  }

  applySearchFilter() {
    const search = this.searchKey.trim().toLowerCase();

    this.filteredEmployees = this.attendance.filter(emp =>
      emp.employee_name?.toLowerCase().includes(search)
    );

    this.pageIndex = 0;
    this.length = this.filteredAttendance.length;

    this.updatePaginatedData();
  }

  clearSearch() {
    this.searchKey = '';
    this.applySearchFilter();
  }
  applyFilters() {
    // Step 1: Apply search
    const searchLower = this.searchKey.trim().toLowerCase();
    this.filteredAttendance  = this.attendance.filter(emp => emp.Name?.toLowerCase().includes(searchLower)
    );

    this.length = this.filteredAttendance.length;
    this.updatePaginatedData();
  }
  updatePaginatedData() {
    const startIndex = this.pageIndex * this.pageSize;
    const endIndex = startIndex + this.pageSize;

    this.paginatedEmployees = this.filteredAttendance.slice(startIndex, endIndex);
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.updatePaginatedData();
  }


  applyDateFilter() {
    const formattedfromDate = this.selectedfromDate
      ? this.formatDate(this.selectedfromDate)
      : '';
    const formattedToDate = this.selectedToDate
      ? this.formatDate(this.selectedToDate)
      : '';
    //    const fromDate = this.formatDate(this.filterForm.value.fromDate);
    // const toDate = this.formatDate(this.filterForm.value.toDate);

    const payload = {
      year: this.selectedYear,
      month: this.selectedMonth,
      fromDate: formattedfromDate,
      toDate: formattedToDate,
      employee_id: this.selectedEmployeeId,

    };

    this.dataService.fetchallAttendance(payload.year, payload.month, payload.fromDate, payload.toDate, payload.employee_id).subscribe(res => {
      this.attendance = res[0] || [];

      this.attendance.forEach((record: any) => {
        record.totalHours = this.calculateDuration(
          record.signIn,
          record.signout
        );
      });

      this.filteredAttendance = [...this.attendance];
      this.length = this.filteredAttendance.length;
      this.pageIndex = 0;

      this.updatePaginatedData();
    });
  }
  applyFilter() {
    this.pageIndex = 0;
    this.fetchAttendance();
  }
  downloadExcel() {
  }

}
