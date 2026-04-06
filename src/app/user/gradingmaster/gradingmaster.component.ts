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
  selector: 'app-gradingmaster',
  templateUrl: './gradingmaster.component.html',
  styleUrls: ['./gradingmaster.component.css']
})
export class GradingmasterComponent {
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
  departments: any;
  grades:any;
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
      grade_name: ['', [Validators.required]],
      department_id: ['', [Validators.required]],
      upper: ['', [Validators.required]],


    });
    this.dataSource.paginator = this.paginator;
    this.fetchGrademaster();
    this.fetchdepartment();
    this.fetchGradenamemaster();
  }

  displayedColumns: string[] = [

    'sno',
    'department',
    'name',
    'upper',
    'action',
  ];
  dataSource: any = [];
  fetchdepartment() {
    this.dataService.fetchDepartmentmaster().subscribe((noticeres) => {
      this.departments = noticeres[0];
    });
  }
  fetchGradenamemaster() {
    this.dataService.fetchGradenamemaster().subscribe((noticeres) => {
      this.grades = noticeres[0];
    });
  }
  onBtnclick() {
    this.visible = !this.visible;
  }

  isEditing(id: number) {
    return this.editingId === id;
  }

  startEdit(expense: any) {
    this.editingId = expense.id;
    this.editExpense = { ...expense };
  }
  insertGrademaster() {
    this.submitted = true;
    if (this.EmpForm.invalid) {
      console.log(this.EmpForm);
      alert('invalid');
      return;
    } else {

      const formData = new FormData();
      formData.append('grade_name', this.EmpForm.value.grade_name);
      formData.append('max_range', this.EmpForm.value.upper);
      formData.append('department_id', this.EmpForm.value.department_id);
      this.dataService.insertGrademaster(formData).subscribe((data) => {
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
      grade_name: this.editExpense.grade_name,
      department_id: this.editExpense.department_id,
      max_range: this.editExpense.max_range,

    };

    this.dataService.updateGrademaster(updatedLeave).subscribe(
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

    this.dataService.fetchGrademaster().subscribe((noticeres) => {
      this.expenses = noticeres[0];

      this.dataSource = new MatTableDataSource(this.expenses);
      this.dataSource.paginator = this.paginator;
    });
  }
  deleteGrademaster(id: any) {
    if (confirm('Do you want to delete this ?')) {

      this.dataService.deleteGrademaster(id).subscribe((data) => {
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
