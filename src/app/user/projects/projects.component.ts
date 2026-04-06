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
  selector: 'app-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.css']
})
export class ProjectsComponent {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  searchKey: string = '';
  filteredEmployees: any[] = [];
  paginatedEmployees: any[] = [];
  pageSize = 10;
  pageIndex = 0;
  length = 0;
  role: any;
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
    this.role = localStorage.getItem('role');
    this.fetchProject();
  }
  projects: any;
 fetchProject() {
  const empid = localStorage.getItem('empid');

  this.dataService.fetchProject(empid).subscribe(res => {
    this.projects = res[0] || [];

    // ✅ initialize filter array
    this.filteredProjects = [...this.projects];

    this.length = this.filteredProjects.length;
    this.pageIndex = 0;

    this.updatePaginatedData();
  });
}

  applySearchFilter() {
    this.dataSource.filter = this.searchKey.trim().toLowerCase();
  }
  clearSearch() {
    this.searchKey = '';
    this.applySearchFilter();
  }
  paginatedProjects:any;
  filteredProjects:any;
 applyFilters() {
  const value = this.searchKey.trim().toLowerCase();

  this.filteredProjects = this.projects.filter(p =>
    p.project_name?.toLowerCase().includes(value)
  );

  this.pageIndex = 0;
  this.length = this.filteredProjects.length;

  this.updatePaginatedData();
}




 updatePaginatedData() {
  const startIndex = this.pageIndex * this.pageSize;
  const endIndex = startIndex + this.pageSize;

  this.paginatedProjects =
    this.filteredProjects.slice(startIndex, endIndex);
}

onPageChange(event: PageEvent) {
  this.pageIndex = event.pageIndex;
  this.pageSize = event.pageSize;
  this.updatePaginatedData();
}

  // updateProjectStatus(projectId: number, status: number) {
  //   const statusText = status === 1 ? 'Approve' : 'Reject';

  //   Swal.fire({
  //     title: `Are you sure you want to ${statusText.toLowerCase()} this project?`,
  //     icon: 'question',
  //     showCancelButton: true,
  //     confirmButtonText: statusText,
  //     cancelButtonText: 'Cancel'
  //   }).then((result) => {
  //     if (result.isConfirmed) {
  //       const payload = {
  //         id: projectId,
  //         status: status
  //       };

  //       this.dataService.approveProjectmd(payload.id, payload.status).subscribe({
  //         next: (res: any) => {
  //           Swal.fire({
  //             title: `Project ${statusText}d!`,
  //             icon: 'success',
  //             timer: 2000,
  //             showConfirmButton: false
  //           });

  //           // TODO: Refresh the list or update the row locally
  //           this.fetchProject();
  //         },
  //         error: (err) => {
  //           Swal.fire({
  //             title: 'Error',
  //             text: 'Something went wrong while updating the project status.',
  //             icon: 'error'
  //           });
  //           console.error('Status update error:', err);
  //         }
  //       });
  //     }
  //   });
  // }
}
