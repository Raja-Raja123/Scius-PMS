import { Component, ViewChild, TemplateRef } from '@angular/core';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { UserserviceService } from '../userservice.service';
import { Workbook } from 'exceljs';
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-viewemployeetimesheet',
  templateUrl: './viewemployeetimesheet.component.html',
  styleUrls: ['./viewemployeetimesheet.component.css']
})
export class ViewemployeetimesheetComponent {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('timesheetDialog') timesheetDialog!: TemplateRef<any>;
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
  filteredTimesheetData: any[] = [];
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
  TimesheetData: any;
  dialogRef!: MatDialogRef<any>;
  selectedRow: any;
  details: any[] = [];
  loading = false;
  selectedDate: Date | null = null;

  constructor(private dataService: UserserviceService, private dialog: MatDialog,) { }

  ngOnInit(): void {
    this.selectedYear = this.getCurrentYear();
    // this.selectedDate = new Date();
    this.fetchTimesheet();
    this.fetchdepartment();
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
  formatDate(date: Date): string {
    const d = new Date(date);
    const month = ('0' + (d.getMonth() + 1)).slice(-2);
    const day = ('0' + d.getDate()).slice(-2);
    return `${d.getFullYear()}-${month}-${day}`;
  }
  formatDecimalToTime(decimal: string | number): string {
    if (!decimal) return '00:00';

    const value = Number(decimal);
    const hours = Math.floor(value);
    const minutes = Math.round((value - hours) * 60);

    return `${hours}:${minutes.toString().padStart(2, '0')}`;
  }
  fetchTimesheet() {
    const formattedDate = this.selectedDate
      ? this.formatDate(this.selectedDate)
      : '';

    const payload = {
      year: this.selectedYear,
      month: this.selectedMonth,
      date: formattedDate,
      department_id: this.selectedDepartment,
      sub_department_id: this.selectedSubDepartment,
      employee_id: this.selectedEmployeeId,

    };

    this.dataService.getallempTimesheetData(payload.year, payload.month, payload.date, payload.department_id, payload.sub_department_id, payload.employee_id,).subscribe(res => {
      this.allTimesheetData = res[0] || [];
      this.length = this.allTimesheetData.length;

      this.pageIndex = 0; // reset page
      this.updatePaginatedData();
    });
  }


  applyFilter() {
    this.pageIndex = 0;
    this.fetchTimesheet();
  }

  onMonthChange(event: any) {
    const month = +event.target.value;
    this.selectedMonth = month;
    this.pageIndex = 0;
    this.fetchTimesheet();
  }
  onYearSelect() {
    this.fetchTimesheet();
  }


  updatePaginatedData() {
    const startIndex = this.pageIndex * this.pageSize;
    const endIndex = startIndex + this.pageSize;

    this.paginatedData = this.allTimesheetData.slice(
      startIndex,
      endIndex
    );
  }



  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.updatePaginatedData();
  }


  openDialog(row: any) {
    this.selectedRow = row;
    this.details = [];
    this.loading = true;

    this.dialogRef = this.dialog.open(this.timesheetDialog, {
      width: '800px'
    });

    this.dataService.getempTimesheetDetails({
      employee_id: row.employee_id,
      date: row.date
    }).subscribe({
      next: (res: any) => {
        this.details = res[0] || [];
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.dialogRef.close();
      }
    });
  }
  getTotalHours(): number {
    return this.details
      .reduce((sum, i) => sum + Number(i.total_hours || 0), 0);
  }
getTotalHoursFormatted(): string {
  const total = this.getTotalHours();
  return this.formatDecimalToTime(total);
}

  downloadExcel(): void {
    if (!this.paginatedData || this.paginatedData.length === 0) {
      alert('No data available to download!');
      return;
    }

    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet('Employee Timesheet');


    const monthName =
      this.months.find((m) => m.value == this.selectedMonth)?.name || 'All';
    const title = `EMPLOYEE_TIMESHEET_${monthName.toUpperCase()}`;
    worksheet.mergeCells('A1:E1');
    const titleCell = worksheet.getCell('A1');
    titleCell.value = title;
    titleCell.font = { size: 14, bold: true, color: { argb: 'FFFFFFFF' } };
    titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
    titleCell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: '305496' }, // Dark blue
    };
    worksheet.getRow(1).height = 25;

    const header = ['Employee', 'Date', 'Total Hours',];
    worksheet.addRow(header);
    const headerRow = worksheet.getRow(2);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: '4472C4' },
      };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
    });


    let rowIndex = 3;
    this.allTimesheetData.forEach((row: any) => {
      const dataRow = worksheet.addRow([
        row.employee_name,
        // row.project_name,
        row.date,
        row.total_hours,
        // row.status == 0 ? 'Not Verified' : row.status >= 1 ? 'Verified' : '',
      ]);

      // const statusCell = dataRow.getCell(5);
      // if (row.status >= 1) {
      //   // Verified → Green
      //   statusCell.fill = {
      //     type: 'pattern',
      //     pattern: 'solid',
      //     fgColor: { argb: '92D050' },
      //   };
      // } else {
      //   // Not Verified → Yellow
      //   statusCell.fill = {
      //     type: 'pattern',
      //     pattern: 'solid',
      //     fgColor: { argb: 'FFD966' },
      //   };
      // }

      dataRow.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' },
        };
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      });

      rowIndex++;
    });


    worksheet.columns.forEach((column) => {
      let maxLength = 0;
      column.eachCell({ includeEmpty: true }, (cell) => {
        const val = cell.value ? cell.value.toString() : '';
        maxLength = Math.max(maxLength, val.length);
      });
      column.width = maxLength < 15 ? 15 : maxLength;
    });


    const fileName = `Employee_Timesheet_${monthName}.xlsx`;
    workbook.xlsx.writeBuffer().then((buffer) => {
      const blob = new Blob([buffer], {
        type:
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = fileName;
      link.click();
    });
  }
}
