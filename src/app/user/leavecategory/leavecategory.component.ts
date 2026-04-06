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
  selector: 'app-leavecategory',
  templateUrl: './leavecategory.component.html',
  styleUrls: ['./leavecategory.component.css']
})
export class LeavecategoryComponent {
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
  editingId: number | null = null; // Keep track of the editing item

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
      category_name: ['', [Validators.required]],
      leavenumber: ['',],

    });
    this.dataSource.paginator = this.paginator;
    this.fetchExpensemaster();
  }

  displayedColumns: string[] = ['sno', 'name', 'description', 'action'];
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
  insertExpensemaster() {
    this.status = status;
    this.submitted = true;
    if (this.EmpForm.invalid) {
      alert('invalid');
      return;
    } else {

      const formData = new FormData();
      formData.append('category_name', this.EmpForm.value.category_name);
      formData.append('leave_number', this.EmpForm.value.leavenumber);
      // formData.append('status', this.status);
      this.dataService.insertleaveCategory(formData).subscribe((data) => {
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
          this.fetchExpensemaster();
          this.EmpForm.reset();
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
    const updatedExpense = {
      id: id,
      category_name: this.editExpense.category_name,
      leave_number: this.editExpense.leave_number,
    };

    this.dataService.updateleaveCategory(updatedExpense).subscribe(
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
          this.fetchExpensemaster();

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
         Swal.fire({
            icon: 'error',
            title: 'Could not update the expense. Please try again.',
            toast: true,
            position: 'top-end',
            timer: 3000,
            timerProgressBar: true,
            showConfirmButton: false
          });
      }
    );
  }

  fetchExpensemaster() {

    this.dataService.fetchleaveCategory().subscribe((noticeres) => {
      this.expenses = noticeres[0];
      this.dataSource = new MatTableDataSource(this.expenses);
      this.dataSource.paginator = this.paginator;
    });
  }
  deleteexpense(id: any) {
    if (confirm('Do you want to delete this ?')) {
      // const data = localStorage.getItem('organization');
      this.dataService.deleteleaveCategory(id).subscribe((data) => {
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
          this.fetchExpensemaster();
          this.EmpForm.reset();
         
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
