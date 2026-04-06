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
  selector: 'app-gradenamemaster',
  templateUrl: './gradenamemaster.component.html',
  styleUrls: ['./gradenamemaster.component.css']
})
export class GradenamemasterComponent {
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
      name: ['', [Validators.required]],
      // note: [''],

    });
    this.dataSource.paginator = this.paginator;
    this.fetchGrademaster();
  }

  displayedColumns: string[] = [
    'sno',
    'name',
    // 'remarks',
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
  insertGradenamemaster() {
    this.submitted = true;
    if (this.EmpForm.invalid) {
      alert('invalid');
      return;
    } else {
      // this.organization = localStorage.getItem('organization');
      const formData = new FormData();
      formData.append('grade_name', this.EmpForm.value.name);
      // formData.append('note', this.EmpForm.value.note);

      // formData.append('organization', this.organization);
      // formData.append('status', this.status);
      this.dataService.insertGradenamemaster(formData).subscribe((data) => {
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
          this.fetchGrademaster();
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
    const updatedLeave = {
      id: id,
      grade_code: this.editExpense.grade_code,
      // note: this.editExpense.note,
    };
    //  console.log(updatedLeave)
    this.dataService.updateGradenamemaster(updatedLeave).subscribe(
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
          this.fetchGrademaster();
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
            title: 'Something wrong. Please try again.',
            toast: true,
            position: 'top-end',
            timer: 3000,
            timerProgressBar: true,
            showConfirmButton: false
          });
      }
    );
  }

  fetchGrademaster() {
    // const data = localStorage.getItem('organization');
    this.dataService.fetchGradenamemaster().subscribe((noticeres) => {
      this.expenses = noticeres[0];
      this.dataSource = new MatTableDataSource(this.expenses);
      this.dataSource.paginator = this.paginator;
    });
  }
  deleteGrademaster(id: any) {
    if (confirm('Do you want to delete this ?')) {
      // const data = localStorage.getItem('organization');
      this.dataService.deleteGradenamemaster(id).subscribe((data) => {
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
          this.fetchGrademaster();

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
