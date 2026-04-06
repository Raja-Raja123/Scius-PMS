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
  selector: 'app-assign-task',
  templateUrl: './assign-task.component.html',
  styleUrls: ['./assign-task.component.css']
})
export class AssignTaskComponent {
 @ViewChild(MatPaginator) paginator!: MatPaginator;
  searchKey: string = '';
  filteredEmployees: any[] = [];
  paginatedEmployees: any[] = [];
  pageSize = 10;
  pageIndex = 0;
  length = 0;
  role:any;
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
  constructor(
    private fb: FormBuilder,
    private dataService: UserserviceService,
    private router: Router,
    private dateAdapter: DateAdapter<Date>
  ) {
    this.dateAdapter.setLocale('en-GB');
  }

  ngOnInit() {
    this.role =localStorage.getItem('role');
    this.fetchProject();
  }
  projects: any;
  fetchProject() {
    const empid = localStorage.getItem('empid');
    this.dataService.fetchProject(empid).subscribe((noticeres) => {
      this.projects = noticeres[0];
      this.dataSource = noticeres[0];
      this.dataSource = new MatTableDataSource(this.dataSource);
      this.dataSource.paginator = this.paginator;
      this.dataSource.filterPredicate = (data: any, filter: string) => {
        return data.name.toLowerCase().includes(filter);
      };
    });
  }
  applySearchFilter() {
    this.dataSource.filter = this.searchKey.trim().toLowerCase();
  }
  clearSearch() {
    this.searchKey = '';
    this.applySearchFilter();
  }
  applyFilters() {
    // Step 1: Apply search
    const searchLower = this.searchKey.trim().toLowerCase();
    this.filteredEmployees = this.projects.filter(emp => emp.Name?.toLowerCase().includes(searchLower)
    );

    this.length = this.filteredEmployees.length;
    this.updatePaginatedData();
  }
  updatePaginatedData() {
    const startIndex = this.pageIndex * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedEmployees = this.filteredEmployees.slice(startIndex, endIndex);
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.updatePaginatedData();
  }
 
}
