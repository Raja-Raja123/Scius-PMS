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
  selector: 'app-allprojectlist',
  templateUrl: './allprojectlist.component.html',
  styleUrls: ['./allprojectlist.component.css']
})
export class AllprojectlistComponent {
@ViewChild(MatPaginator) paginator!: MatPaginator;
  searchKey: string = '';
  filteredEmployees: any[] = [];
  paginatedEmployees: any[] = [];
  pageSize = 10;
  pageIndex = 0;
  length = 0;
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

    this.fetchALL();
  }
  projects: any;
  fetchALL() {
    this.dataService.fetchallprojects().subscribe((res) => {
      if (res && res.length > 0) {
        // API returns response as [ [ {...}, {...} ] ]
        this.projects = res[0] || [];
      } else {
        this.projects = [];
      }

      this.length = this.projects.length;
      this.dataSource = new MatTableDataSource(this.projects);
      this.dataSource.paginator = this.paginator;
      this.dataSource.filterPredicate = (data: any, filter: string) => {
        return data.employee_name.toLowerCase().includes(filter);
      };
    });
  }
  getProjectNames(projects: any[]): string {
    if (!projects || projects.length === 0) {
      return 'No Projects';
    }
    return projects.map(p => p.project_name).join(', ');
  }
  applySearchFilter() {
    this.dataSource.filter = this.searchKey.trim().toLowerCase();
  }
  clearSearch() {
    this.searchKey = '';
    this.applySearchFilter();
  }
  applyFilters() {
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
