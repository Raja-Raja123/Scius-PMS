import { Component, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DateAdapter } from '@angular/material/core';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { Router, ActivatedRoute } from '@angular/router';
import { UserserviceService } from '../userservice.service';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-updateprojectmilestone',
  templateUrl: './updateprojectmilestone.component.html',
  styleUrls: ['./updateprojectmilestone.component.css']
})
export class UpdateprojectmilestoneComponent {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  message: any;
  EmpForm!: FormGroup;
  status: any;
  msg: any;
  submitted = false;
  validatormsggshow: any;
  visible: boolean = true;

  project_name: any;

  searchKey: string = '';
  role: any;
  filteredEmployees: any[] = [];
  paginatedEmployees: any[] = [];
  pageSize = 10;
  pageIndex = 0;
  length = 0;

  projectData: any;

  dataSource: any = [];
  editIndex: number | null = null;
  constructor(
    private fb: FormBuilder,
    private dataService: UserserviceService,
    private router: Router,
    private route: ActivatedRoute,
    private dateAdapter: DateAdapter<Date>
  ) {
    this.dateAdapter.setLocale('en-GB');
  }

  ngOnInit() {
    this.role = localStorage.getItem('role');
    this.fetchProjectDetails();
    this.fetchDeliverableddata();
  }

  onBtnclick() {
    this.visible = !this.visible;
  }

  fetchProjectDetails() {
    const id = this.route.snapshot.params['id'];
    const empid = localStorage.getItem('empid');
    this.dataService.fetchProjectbyId(id, empid).subscribe((noticeres) => {
      this.projectData = noticeres[0][0];
    });
  }

  Deliverableddata: any;
  fetchDeliverableddata() {
    const id = this.route.snapshot.params['id'];
    this.dataService.fetchDeliverablesdata(id).subscribe((noticeres) => {
      this.Deliverableddata = noticeres[0];
      console.log(this.Deliverableddata);

    });
  }
  editRow(index: number) {
    this.editIndex = index;

    const row = this.Deliverableddata[index];
    console.log(row);

    row.newMilestoneName = row.milestone_name;
    row.newDescription = row.description;
    row.newPercentage = row.percentage;
    row.newStatus = row.status;
  }
  cancelEdit() {
    this.editIndex = null;
  }

  saveStatus(row: any, index: number) {
    console.log(row);
    const updatedStatus = row.newStatus;

    this.dataService.updateMilestone(row.project_id, row.milestone_index, updatedStatus).subscribe({
      next: (res) => {
        // Update local data
        this.Deliverableddata[index].status = updatedStatus;
        this.editIndex = null;
        Swal.fire({
          icon: 'success',
          title: 'Milestone status updated successfully!',
          toast: true,
          position: 'top-end',
          timer: 3000,
          timerProgressBar: true,
          showConfirmButton: false
        });
      },
      error: (err) => {
        Swal.fire('Error', 'Failed to update status', 'error');
      },
    });
  }

}
