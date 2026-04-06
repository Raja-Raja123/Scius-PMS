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
  selector: 'app-critical-project',
  templateUrl: './critical-project.component.html',
  styleUrls: ['./critical-project.component.css']
})
export class CriticalProjectComponent {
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

 
  this.loadcriticalProjectReportdata();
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
    this.loadcriticalProjectReportdata();
  }

  onDepartmentChange() {

    this.selectedSubDepartment = '';

    // if (this.selectedDepartment) {
      this.dataService
        .fetchsubdeptbydept(this.selectedDepartment)
        .subscribe((res) => {
          this.subdepts = res[0] || [];
        });
      this.loadcriticalProjectReportdata();
    // } else {
    //   this.subdepts = [];
    // }

  }
  onSubDepartmentChange(): void {
    this.loadcriticalProjectReportdata();
  }

  loadcriticalProjectReportdata() {
    this.dataService.loadcriticalProjectReportdata(this.selectedDepartment,this.selectedSubDepartment).subscribe((res: any) => {
      this.allProjectData = res[0] || [];
      // console.log(this.allProjectData);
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
}
