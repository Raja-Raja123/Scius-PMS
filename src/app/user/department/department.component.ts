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
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
@Component({
  selector: 'app-department',
  templateUrl: './department.component.html',
  styleUrls: ['./department.component.css']
})
export class DepartmentComponent {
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
  employees: any;
  autoemps: any;
  filteredEmployees$!: Observable<any[]>;
  editEmployeeControl = new FormControl();
  filteredEditEmployees$!: Observable<any[]>;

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
      note: [''],
      department_head_id: ['']

    });
    this.dataSource.paginator = this.paginator;
    this.fetchDepartmentmaster();
    this.fetchEmployeedata();
  }

  displayedColumns: string[] = [
    'sno',
    'name',
    'department_head',
    'remarks',
    'action',
  ];
  dataSource: any = [];

  onBtnclick() {
    this.visible = !this.visible;
  }

  isEditing(id: number) {
    return this.editingId === id;
  }

  startEdit(dept: any) {
    this.editingId = dept.id;
    this.editExpense = { ...dept };

    // Preselect employee object
    const selectedEmp = this.autoemps.find(
      (e: any) => e.id === dept.department_head_id
    );

    this.editEmployeeControl.setValue(selectedEmp || null);

    this.filteredEditEmployees$ = this.editEmployeeControl.valueChanges.pipe(
      startWith(selectedEmp),
      map(value =>
        typeof value === 'string'
          ? value
          : value?.name || ''
      ),
      map(name =>
        name ? this._filterEmployees(name) : this.autoemps.slice()
      )
    );
  }

  insertDepartmentmaster() {
    this.submitted = true;
    if (this.EmpForm.invalid) {
      alert('invalid');
      return;
    } else {
      // this.organization = localStorage.getItem('organization');
      const formData = new FormData();
      formData.append('name', this.EmpForm.value.name);
      formData.append('note', this.EmpForm.value.note);
      formData.append('department_head_id', this.EmpForm.value.department_head_id.id);
      // formData.append('organization', this.organization);
      // formData.append('status', this.status);
      this.dataService.insertDepartmentmaster(formData).subscribe((data) => {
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
          this.fetchDepartmentmaster();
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
    const selectedEmp = this.editEmployeeControl.value;

    const updatedDept = {
      id: id,
      name: this.editExpense.name,
      note: this.editExpense.note,
      department_head_id: selectedEmp?.id || null
    };

    this.dataService.updateDepartmentmaster(updatedDept).subscribe(
      (response) => {
        if (response[0].status === 1) {
          Swal.fire({
            icon: 'success',
            title: response[0].message,
            toast: true,
            position: 'top-end',
            timer: 3000,
            showConfirmButton: false
          });
          this.fetchDepartmentmaster();
          this.editingId = null;
        }
      }
    );
  }


  fetchDepartmentmaster() {
    // const data = localStorage.getItem('organization');
    this.dataService.fetchDepartmentmaster().subscribe((noticeres) => {
      this.expenses = noticeres[0];
      this.dataSource = new MatTableDataSource(this.expenses);
      this.dataSource.paginator = this.paginator;
    });
  }
  deleteDepartmentmaster(id: any) {
    if (confirm('Do you want to delete this ?')) {
      // const data = localStorage.getItem('organization');
      this.dataService.deleteDepartmentmaster(id).subscribe((data) => {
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
          this.fetchDepartmentmaster();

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
  private _filterEmployees(name: string): any[] {
    const filterValue = name.toLowerCase();
    return this.autoemps.filter(emp => emp.name.toLowerCase().includes(filterValue));
  }

  get employeeControl(): FormControl {
    return this.EmpForm.get('department_head_id') as FormControl;
  }
  displayEmployee = (employee: any): string => {
    if (!employee) {
      return '';
    }

    // If its already an object
    if (typeof employee === 'object') {
      return `${employee.name} (${employee.emp_id})`;
    }

    // If its an ID, find it
    const emp = this.autoemps?.find((e: any) => e.id === employee);
    return emp ? `${emp.name} (${emp.emp_id})` : '';
  };
  fetchEmployeedata() {
    this.dataService.fetchEmployeedata().subscribe((res) => {
      this.employees = res[0] || [];
      this.autoemps = this.employees;
      this.filteredEmployees$ = this.employeeControl.valueChanges.pipe(
        startWith(''),
        map(value => {
          if (typeof value === 'number') {
            const emp = this.autoemps.find((e: any) => e.id === value);
            return emp?.name || '';
          }
          return value;
        }),
        map(name => name ? this._filterEmployees(name) : this.autoemps.slice())
      );


    });
  }
}
