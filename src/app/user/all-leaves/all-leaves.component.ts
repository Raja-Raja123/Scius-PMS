import { Component, Inject, ViewChild, TemplateRef } from '@angular/core';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { Router } from '@angular/router';
import {
  FormControl,
  FormGroup,
  Validators,
  FormBuilder,
  ReactiveFormsModule,
  FormArray, AbstractControl, ValidationErrors
} from '@angular/forms';
import { UserserviceService } from '../userservice.service';
import { first } from 'rxjs';
import Swal from 'sweetalert2';
import { MatTableDataSource } from '@angular/material/table';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { DateAdapter } from '@angular/material/core';
import { Workbook } from 'exceljs';
import { Url } from 'src/app/url/url';
@Component({
  selector: 'app-all-leaves',
  templateUrl: './all-leaves.component.html',
  styleUrls: ['./all-leaves.component.css']
})
export class AllLeavesComponent {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('rejectDialog') rejectDialog!: TemplateRef<any>;

  imgUrl = Url.imgUrl;
  message: any;
  submitted = false;
  showyesdiv = true;
  result: any;
  status: any;
  msg: any;
  validatormsggshow: any;
  visible: boolean = true;
  searchQuery: string = '';
  Leaves: any;
  types: any;
  searchKey: string = '';
  filteredEmployees: any[] = [];
  paginatedEmployees: any[] = [];
  departments: any;
  pageSize = 10;
  pageIndex = 0;
  length = 0;
  selectedRow: any;
  rejectNote: string = '';
  dialogVisible: boolean = false;
  dataSource: any = [];
  role: any; empid: any;

  constructor(
    private fb: FormBuilder,
    private dataService: UserserviceService,
    private router: Router,
    private dateAdapter: DateAdapter<Date>
  ) {
    this.dateAdapter.setLocale('en-GB');
  }
  ngOnInit() {
    this.role = Number(localStorage.getItem('role'));
    this.empid = localStorage.getItem('empid');
    // console.log(this.role);
    this.dataSource.paginator = this.paginator;
    this.fetchAllLeave();
  }
  fetchAllLeave() {
    const empid = localStorage.getItem('empid');
    this.dataService.fetchAllleave(empid).subscribe((res) => {
      this.Leaves = res[0] || [];
      // console.log(this.Leaves);
      this.applyFilters();
      setTimeout(() => {
        this.updatePaginatedData();
      });
    });
  }


  applyFilters() {
    const searchLower = this.searchKey.trim().toLowerCase();

    if (!searchLower) {
      this.filteredEmployees = [...this.Leaves];
    } else {
      this.filteredEmployees = this.Leaves.filter(emp =>
        emp.leave_category_name?.toLowerCase().includes(searchLower) ||
        emp.reason?.toLowerCase().includes(searchLower)
      );
    }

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

  applySearchFilter() {
    this.pageIndex = 0;
    this.applyFilters();
  }

  clearSearch() {
    this.searchKey = '';
    this.applySearchFilter();
  }
  approveleave(row: any) {
    const body = {
      id: row.id,
      status: 1,
      approver_id: this.empid
    };

    this.dataService.updateLeaveStatus(body).subscribe((res) => {
      this.status = res[0].status;
      this.msg = res[0].message;
      if (this.status == 1) {
        Swal.fire({
          icon: 'success',
          title: this.msg,
          toast: true,
          position: 'top-end',
          timer: 6000,
          timerProgressBar: true,
          showConfirmButton: false
        });
        this.fetchAllLeave();
      } else if (this.status == 0) {
        Swal.fire({
          icon: 'error',
          title: this.msg,
          toast: true,
          position: 'top-end',
          timer: 6000,
          timerProgressBar: true,
          showConfirmButton: false
        });
        // this.EmpForm.reset();
      }
      else {
        this.validatormsggshow = res[0].ValidationError;
        // console.log(this.validatormsggshow)
      }
    });
  }

  openRejectDialog(row: any) {
    this.selectedRow = row;
    this.rejectNote = '';
    this.dialogVisible = true;
  }
  closeDialog() {
    this.dialogVisible = false;
  }
  submitRejection() {
    if (!this.rejectNote) {
      Swal.fire('Error', 'Please enter a rejection note!', 'error');
      return;
    }

    const payload = {
      id: this.selectedRow.id,
      status: 2,
      reject_reason: this.rejectNote,
      approver_id: this.empid
    };

    this.dataService.updateLeaveStatus(payload).subscribe((res) => {
      this.status = res[0].status;
      this.msg = res[0].message;
      if (this.status == 1) {
        Swal.fire({
          icon: 'success',
          title: this.msg,
          toast: true,
          position: 'top-end',
          timer: 6000,
          timerProgressBar: true,
          showConfirmButton: false
        });
        this.dialogVisible = false;
        this.fetchAllLeave();
      } else if (this.status == 0) {
        Swal.fire({
          icon: 'error',
          title: this.msg,
          toast: true,
          position: 'top-end',
          timer: 6000,
          timerProgressBar: true,
          showConfirmButton: false
        });

      }
      else {
        this.validatormsggshow = res[0].ValidationError;

      }

    });
  }
  canShowAction(element: any): boolean {
    return (
      (this.role == 4 && element.hr_status == 0) ||
      (this.role == 3 && element.pm_status == 0) ||
      (this.role == 0 && element.reporting_status == 0) ||
      (
        element.final_status == 0 &&
        element.hr_status == 0 &&
        element.pm_status == 0 &&
        element.reporting_status == 0
      )
    );
  }

  // openRejectModal(row: any) {
  //   Swal.fire({
  //     title: 'Reject Leave',
  //     input: 'text',
  //     inputLabel: 'Enter Reason',
  //     inputPlaceholder: 'Reason for rejection',
  //     inputValidator: (value) => {
  //       if (!value) {
  //         return 'Reason is required';
  //       }
  //       return null;
  //     },
  //     showCancelButton: true,
  //     confirmButtonText: 'Submit'
  //   }).then((result) => {
  //     if (result.isConfirmed) {
  //       this.rejectleave(row, result.value);
  //     }
  //   });
  // }
  // rejectleave(row: any, reason: string) {

  //   const body = {
  //     id: row.id,
  //     status: 2,
  //     reject_reason: reason
  //   };

  //   this.dataService.updateLeaveStatus(body).subscribe(res => {
  //     Swal.fire("Rejected!", "Leave request rejected", "success");
  //     this.fetchAllLeave();
  //   });
  // }

}
