import { Component, Inject, ViewChild, TemplateRef } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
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
import { MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { DateAdapter } from '@angular/material/core';
import { Workbook } from 'exceljs';
@Component({
  selector: 'app-view-taskemployee',
  templateUrl: './view-taskemployee.component.html',
  styleUrls: ['./view-taskemployee.component.css']
})
export class ViewTaskemployeeComponent {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('statusDialog') statusDialog!: TemplateRef<any>;
  dataSource: MatTableDataSource<any> = new MatTableDataSource([]);
  tasks: any;
  filterDate: Date | null = null;
  id: any;
  taskstatus: any;
  status: any;
  msg: any;
  note: any;

  startDate: any;
  endDate: any;
  updateDate: any;

  displayedColumns: string[] = [
    'sno',
    'project',
    'task',
    'start',
    'end',
    'workstatus',
    'Note',
    'updatedate',
    'status',
    'action',
  ];

  constructor(
    private fb: FormBuilder,
    private dataService: UserserviceService,
    private router: Router,
    private dateAdapter: DateAdapter<Date>,
    private dialog: MatDialog
  ) {
    this.dateAdapter.setLocale('en-GB');
  }

  ngOnInit() {
    this.fetchTaskAssign();
  }

  fetchTaskAssign() {
    const empid = localStorage.getItem('empid');
    this.dataService.fetchTaskAssign(empid).subscribe((noticeres) => {
      this.tasks = noticeres[0];
      this.dataSource = new MatTableDataSource(this.tasks);
      this.dataSource.paginator = this.paginator;

    });
  }
  updateStatus(id: any) {
    this.id = id;
    const task = this.tasks.find((t: any) => t.id === id);
    if (task) {
      this.taskstatus = task.employee_status;
      this.note = task.employeenote;
      this.startDate = task.startDate === 0 ? '' : task.startDate;
      this.endDate = task.endDate === 0 ? '' : task.endDate;
    }

    const dialogRef = this.dialog.open(this.statusDialog, {
      width: '430px',
      height: '450px',
      data: { id: id },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        console.log('Status Submitted');
      }
    });
  }

  submitStatus(dialogRef: any) {
    const formData = {
      id: this.id,
      taskStatus: this.taskstatus,
      note: this.note,
    };

    this.dataService.updateTaskstatus(this.id, this.taskstatus, this.note)
      .pipe(first())
      .subscribe(
        (data) => {
          this.status = data[0].status;
          this.msg = data[0].message;
          if (this.status == 1) {
            Swal.fire({
              icon: 'success',
              title: this.msg,
              toast: true,
              position: 'top-end',
              timer: 3000,
              timerProgressBar: true,
              showConfirmButton: false
            });

            dialogRef.close();
            this.fetchTaskAssign();

          } else {
            Swal.fire({
              icon: 'error',
              title: this.msg,
              toast: true,
              position: 'top-end',
              timer: 3000,
              timerProgressBar: true,
              showConfirmButton: false
            });
          }
        },
        (err) => {
          console.log(err);
          Swal.fire(
            'Error',
            'Something went wrong with the server. Please try again later.',
            'error'
          );
        }
      );
  }


}
