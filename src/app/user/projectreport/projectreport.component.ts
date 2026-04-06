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
  selector: 'app-projectreport',
  templateUrl: './projectreport.component.html',
  styleUrls: ['./projectreport.component.css']
})
export class ProjectreportComponent {
  financialYears: any;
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
  constructor(private router: Router, private dataService: UserserviceService, private dateAdapter: DateAdapter<Date>) {
    this.dateAdapter.setLocale('en-GB');

  }
  ngOnInit(): void {

    this.selectedYear = this.getCurrentFinancialYear();
    this.generateFinancialYears();
    this.loadallProjectReportdata(this.selectedYear);
    this.fetchdepartment();
  
  }

  getCurrentFinancialYear(): string {
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1;

    // Financial year starts in April
    const startYear = currentMonth >= 4 ? currentYear : currentYear - 1;
    const endYear = (startYear + 1).toString().slice(-2); // <-- fix here

    return `${startYear}-${endYear}`;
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

  onYearSelect() {
    this.loadallProjectReportdata(this.selectedYear);
  }
  allProjectData: any[] = [];
  filteredProjectData: any[] = [];

  fetchdepartment() {
    this.dataService.fetchDepartmentmaster().subscribe((noticeres) => {
      this.departments = noticeres[0];

    });
    this.loadallProjectReportdata(this.selectedYear);
  }

  onDepartmentChange() {

    this.selectedSubDepartment = '';

    if (this.selectedDepartment) {
      this.dataService
        .fetchsubdeptbydept(this.selectedDepartment)
        .subscribe((res) => {
          this.subdepts = res[0] || [];
        });
      this.loadallProjectReportdata(this.selectedYear);
    } else {
      this.subdepts = [];
    }

  }
  onSubDepartmentChange(): void {
    this.loadallProjectReportdata(this.selectedYear);
  }

  loadallProjectReportdata(year: any) {
    this.dataService.getallProjectReportdata(year).subscribe((res: any) => {
      this.allProjectData = res[0] || [];
      this.filteredProjectData = [...this.allProjectData];
      this.length = this.filteredProjectData.length;
      this.updatePaginatedData();
    });
  }
  generateReport(id: any) {

    this.router.navigate(['Project-Report-view', id]);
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
  createLocalDate(d: string | Date): Date {
    const date = new Date(d);
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

}
