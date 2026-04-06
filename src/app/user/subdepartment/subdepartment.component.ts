import { Component, Inject, ViewChild } from '@angular/core';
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
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { DateAdapter } from '@angular/material/core';
import { Workbook } from 'exceljs';
@Component({
  selector: 'app-subdepartment',
  templateUrl: './subdepartment.component.html',
  styleUrls: ['./subdepartment.component.css']
})
export class SubdepartmentComponent {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  status: any;
  msg: any;
  validatormsggshow: any;
  visible: boolean = true;
  submitted: any;
  EmpForm!: FormGroup;
  organization: any;
  expenses: any;
  editExpense: any = {};
  editingId: number | null = null;
  departments: any
  constructor(
    private fb: FormBuilder,
    private dataService: UserserviceService,
    private router: Router,
    private dateAdapter: DateAdapter<Date>
  ) {
    this.dateAdapter.setLocale('en-GB');
  }

  ngOnInit() {
    this.EmpForm = this.fb.group({
      department_id: ['', [Validators.required]],
      name: ['', [Validators.required]],
      role: [''],
      // remark: [''],
    });
    this.dataSource.paginator = this.paginator;
    this.fetchSubdeptmaster();
    this.fetchdepartment();
  }

  displayedColumns: string[] = [
    'sno',
    'department',
    'designation',
    // 'role',
    'action',
  ];
  dataSource: any = [];

  onBtnclick() {
    this.visible = !this.visible;
  }

  isEditing(id: number) {
    return this.editingId === id;
  }

  startEdit(expense: any) {
    this.editingId = expense.id;
    this.editExpense = { ...expense }; // Copy the expense data for editing
  }
  insertDesignationMaster() {
    this.status = status;
    this.submitted = true;
    if (this.EmpForm.invalid) {
      alert('invalid');
      return;
    } else {
      // this.organization = localStorage.getItem('organization');
      const formData = new FormData();

      formData.append('department_id', this.EmpForm.value.department_id);
      formData.append('name', this.EmpForm.value.name);
      formData.append('role', this.EmpForm.value.role);
      // formData.append('remark', this.EmpForm.value.remark);
      // formData.append('organization', this.organization);
      // formData.append('status', this.status);
      this.dataService.insertSubdeptmaster(formData).subscribe((data) => {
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
          this.fetchSubdeptmaster();
        } else if (this.status == 0) {
          Swal.fire({
            icon: 'error',
            title: this.msg,
            toast: true,
            position: 'top-end',
            timer: 3000,
            timerProgressBar: true,
            showConfirmButton: false
          });
        } else {
          this.validatormsggshow = data[0].ValidationError;
        }
      });
    }
  }
  saveEdit(id: number) {
    const updatedLeave = {
      id: id,
      name: this.editExpense.name,
      department_id: this.editExpense.department_id,
      role: this.editExpense.role,
      // remark: this.editExpense.remark,
    };

    this.dataService.updateSubdeptmaster(updatedLeave).subscribe(
      (response) => {
        this.status = response[0].status;
        this.msg = response[0].message;
        if (this.status === 1) {
            Swal.fire({
            icon: 'success',
            title: this.msg,
            toast: true,
            position: 'top-end',
            timer: 3000,
            timerProgressBar: true,
            showConfirmButton: false
          });
          this.fetchSubdeptmaster();
          this.editingId = null;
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
      (error) => {
        Swal.fire(
          'Error',
          'Something wrong. Please try again.',
          'error'
        );
      }
    );
  }

  fetchSubdeptmaster() {
    // const data = localStorage.getItem('organization');
    this.dataService.fetchSubdeptmaster().subscribe((noticeres) => {
      this.expenses = noticeres[0];
      this.dataSource = new MatTableDataSource(this.expenses);
      this.dataSource.paginator = this.paginator;
    });
  }
  fetchdepartment() {
    // const data = localStorage.getItem('organization');
    this.dataService.fetchDepartmentmaster().subscribe((noticeres) => {
      this.departments = noticeres[0];
      //console.log(this.jjp)
    });
  }
  deleteSubdeptmaster(id: any) {
    if (confirm('Do you want to delete this ?')) {
      // const data = localStorage.getItem('organization');
      this.dataService.deleteSubdeptmaster(id).subscribe((data) => {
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
          this.fetchSubdeptmaster();
        } else if (this.status == 0) {
          Swal.fire({
            icon: 'error',
            title: this.msg,
            toast: true,
            position: 'top-end',
            timer: 3000,
            timerProgressBar: true,
            showConfirmButton: false
          });
        } else {
          this.validatormsggshow = data[0].ValidationError;
        }
      });
    }
  }
}
