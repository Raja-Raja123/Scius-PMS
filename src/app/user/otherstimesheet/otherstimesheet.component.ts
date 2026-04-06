import { Component, ViewChild } from '@angular/core';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { UserserviceService } from '../userservice.service';
import { Workbook } from 'exceljs';
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
@Component({
  selector: 'app-otherstimesheet',
  templateUrl: './otherstimesheet.component.html',
  styleUrls: ['./otherstimesheet.component.css']
})
export class OtherstimesheetComponent {
  @ViewChild(MatPaginator) paginator!: MatPaginator;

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

  selectedMonth: number = new Date().getMonth() + 1; // ✅ Current month
  allTimesheetData: any[] = [];
  TimesheetData: any[] = [];
  paginatedData: any[] = [];
  financialYears: any;
  selectedYear: any;
  selectedDepartment: string = '';
  selectedSubDepartment: string = '';
  departments: any;
  subdepts: any;
  pageSize = 50;
  pageIndex = 0;
  length = 0;
  employees: any;
  selectedSatus: string = '';
  constructor(private dataService: UserserviceService) { }

  ngOnInit(): void {
    this.selectedYear = this.getCurrentYear();
    this.fetchTimesheet();
    // this.fetchdepartment();
    this.generateYears();
    this.fetchallEmployees();
    this.employeeControl.valueChanges.subscribe(value => {
      this.filterEmployee(value);
    });
    this.employeeControl.valueChanges.subscribe(value => {
      if (!value || typeof value === 'string') {

        this.selectedEmployeeId = '';
      }
      this.filterEmployee(value);
    });
  }
  fetchdepartment() {
    this.dataService.fetchDepartmentmaster().subscribe((noticeres) => {
      this.departments = noticeres[0];

    });
  }
  employeeSearch = '';
  filteredEmployees: any[] = [];
  selectedEmployeeId: any = '';
  employeeControl = new FormControl('');


  fetchallEmployees() {
    //  alert("hii");
    this.dataService.fetchallEmployees(this.selectedDepartment, this.selectedSubDepartment,).subscribe(res => {
      this.employees = res[0];
      this.filteredEmployees = this.employees;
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

  onDepartmentChange(): void {

    this.selectedEmployeeId = '';
    this.employeeControl.setValue('');

    this.selectedSubDepartment = '';

    this.dataService
      .fetchsubdeptbydept(this.selectedDepartment)
      .subscribe((res) => {
        this.subdepts = res[0] || [];
      });

    this.fetchallEmployees();
    this.fetchTimesheet();
  }

  onSubDepartmentChange(): void {
    this.fetchTimesheet();
    this.fetchallEmployees();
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

  fetchTimesheet() {
    const payload = {
      year: this.selectedYear,
      month: this.selectedMonth,
      // department_id: this.selectedDepartment,
      // sub_department_id: this.selectedSubDepartment,
      employee_id: this.selectedEmployeeId,
      // status:this.selectedSatus

    };

    this.dataService.getallemployeeTimesheetData(payload.employee_id, payload.year, payload.month).subscribe(res => {
      this.TimesheetData = res[0] || [];
      this.length = this.TimesheetData.length;
      this.pageIndex = 0;
      this.updatePaginatedData();
    });
  }


  applyFilter() {
    this.pageIndex = 0;
    this.fetchTimesheet();
  }

  onMonthChange(event: any) {

    this.selectedMonth = event.value;
    this.pageIndex = 0;
    this.fetchTimesheet();
  }
  onYearSelect() {
    this.fetchTimesheet();
  }


  updatePaginatedData() {
    const startIndex = this.pageIndex * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedData = this.TimesheetData.slice(startIndex, endIndex);
  }


  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.updatePaginatedData();
  }
  downloadExcel() {

    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet('Timesheet Report');

    // ✅ Header row
    const header = worksheet.addRow([
      'Date',
      'Employee Name',
      'Project',
      'Work Done',
      'Hours',
    ]);

    // ✅ Header style
    header.eachCell(cell => {
      cell.font = { bold: true };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFD9D9D9' } // light gray
      };
    });

    // ✅ Data rows
    this.TimesheetData.forEach((row: any) => {

      const excelRow = worksheet.addRow([
        row.date,
        row.employee_name,
        row.project_name == null ? "Other" : row.project_name,
        row.task_description,
        row.total_hours,

      ]);

      // ✅ Color logic
      // const bgColor =
      //   row.status === 'Match'
      //     ? 'FFD4EDDA' // light green
      //     : 'FFF8D7DA'; // light red

      // excelRow.eachCell(cell => {
      //   cell.fill = {
      //     type: 'pattern',
      //     pattern: 'solid',
      //     fgColor: { argb: bgColor }
      //   };
      // });
    });

    // ✅ Auto column width
    worksheet.columns.forEach(column => {
      let maxLength = 12;
      column.eachCell({ includeEmpty: true }, cell => {
        maxLength = Math.max(maxLength, String(cell.value ?? '').length);
      });
      column.width = maxLength + 2;
    });

    // ✅ Download
    workbook.xlsx.writeBuffer().then(buffer => {
      const blob = new Blob([buffer], {
        type:
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Timesheet_Report_${new Date()
        .toISOString()
        .slice(0, 10)}.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }



}
