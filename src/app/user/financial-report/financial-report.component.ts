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
import { Workbook } from 'exceljs';
@Component({
  selector: 'app-financial-report',
  templateUrl: './financial-report.component.html',
  styleUrls: ['./financial-report.component.css']
})
export class FinancialReportComponent {
 financialYears = ['2023-24', '2024-25', '2025-26'];
  selectedYear: string = '';
  projectDetails: any = null;
  paginatedData: any[] = [];

  selectedDepartment: string = '';
  selectedSubDepartment: string = '';
  departments: any;
  subdepts: any;
  pageSize = 10;
  pageIndex = 0;
  length = 0;
  constructor(private router: Router, private dataService: UserserviceService) { }
ngOnInit(): void {
  
  this.selectedYear = this.getCurrentFinancialYear();

 
  this.loadFinancialReportdata();
  this.fetchdepartment();
}

  getCurrentFinancialYear(): string {
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1;

    // Financial year starts in April
    const startYear = currentMonth >= 4 ? currentYear : currentYear - 1;
    const endYear = startYear + 1;

    return `${startYear}-${endYear}`;
  }

  // onYearSelect() {
  //   this.loadallProjectReportdata(this.selectedYear);
  // }
  allProjectData: any[] = [];
  filteredProjectData: any[] = [];

  fetchdepartment() {
    this.dataService.fetchDepartmentmaster().subscribe((noticeres) => {
      this.departments = noticeres[0];

    });
    this.loadFinancialReportdata();
  }

  onDepartmentChange() {

    this.selectedSubDepartment = '';

    // if (this.selectedDepartment) {
      this.dataService
        .fetchsubdeptbydept(this.selectedDepartment)
        .subscribe((res) => {
          this.subdepts = res[0] || [];
        });
      this.loadFinancialReportdata();
    // } else {
    //   this.subdepts = [];
    // }

  }
  onSubDepartmentChange(): void {
    this.loadFinancialReportdata();
  }

  loadFinancialReportdata() {
    this.dataService.loadFinancialReportdata(this.selectedDepartment,this.selectedSubDepartment).subscribe((res: any) => {
      this.allProjectData = res[0] || [];
      console.log(this.allProjectData);
      this.filteredProjectData = [...this.allProjectData];
      this.length = this.filteredProjectData.length;
      this.updatePaginatedData();
    });
  }
  
  updatePaginatedData() {
    const startIndex = this.pageIndex * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedData = this.filteredProjectData.slice(startIndex, endIndex);
  }


  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.updatePaginatedData();
  }
  downloadExcel() {
  const workbook = new Workbook();
  const worksheet = workbook.addWorksheet('Profit_Loss_Report');

  // ===== Title =====
  worksheet.mergeCells('A1:E1');
  worksheet.getCell('A1').value = 'Profit / Loss Report';
  worksheet.getCell('A1').font = { size: 14, bold: true };
  worksheet.getCell('A1').alignment = {
    vertical: 'middle',
    horizontal: 'center'
  };

  // ===== Header =====
  worksheet.addRow([
    'Project Reference Id',
    'Project Name',
    'Contract Cost',
    'Estimation Cost',
    'Actual Expense',
    'Profit',
  ]);

  worksheet.getRow(2).font = { bold: true };

  // ===== Data =====
  this.filteredProjectData.forEach((row) => {
    worksheet.addRow([
      row.project_code,
      row.project_name,
      row.contract_value,
      row.estimation_cost,
      row.actual_expense,
      row.profit
    ]);
  });

  // ===== Column Width =====
  worksheet.columns = [
    { width: 25 },
    { width: 40 },
    { width: 20 },
    { width: 20 },
    { width: 20 }
  ];

  const fileName = `Profit_Loss_Report_${Date.now()}.xlsx`;

  workbook.xlsx.writeBuffer().then((buffer) => {
    const blob = new Blob([buffer], {
      type:
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    link.click();

    // Optional: Cleanup
    URL.revokeObjectURL(link.href);
  });
}


}
