import { Component, Inject, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { Router, ActivatedRoute } from '@angular/router';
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
import { DateAdapter } from '@angular/material/core';
@Component({
  selector: 'app-assign-taskemployee',
  templateUrl: './assign-taskemployee.component.html',
  styleUrls: ['./assign-taskemployee.component.css']
})
export class AssignTaskemployeeComponent {
 @ViewChild(MatPaginator) paginator!: MatPaginator;
  EmpForm!: FormGroup;
  employees: any;
  id: any;
  organization: any;
  tasks: any;
  searchKey: string = '';
  displayedColumns: string[] = [
    'sno',
    'name',
    'note',
    'startdate',
    'enddate',
    'workstatus',
    'empnote',
    'updatedate',
    'status',
    // 'action',
  ];
  dataSource: MatTableDataSource<any> = new MatTableDataSource([]);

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
    this.id = this.route.snapshot.params['id'];
    this.EmpForm = this.fb.group({
      assigns: this.fb.array([]),
    });
    this.fetchTask();
    this.fetchEmployees();

    this.addAssign(); // Add at least one empty assign group
  }

  get assigns() {
    return this.EmpForm.get('assigns') as FormArray;
  }

  addAssign() {
    const assignGroup = this.fb.group({
      employee: ['', Validators.required],
      note: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      status: ['', Validators.required],
    });
    this.assigns.push(assignGroup);
  }

  removeAssign(index: number) {
    this.assigns.removeAt(index);
  }

  fetchEmployees() {
   
    this.dataService
      .fetchpojectwiseEmployee(this.id)
      .subscribe((response) => {
        this.employees = response[0];
      });
  }

  insertTask() {
    if (this.EmpForm.invalid) {
      Swal.fire('Invalid', 'Please fill in all required fields', 'warning');
      return;
    }
     const formValue = this.EmpForm.getRawValue();
    this.id = this.route.snapshot.params['id'];
    const formData = new FormData();
   
    formData.append('project_id', this.id);
    const addArray = this.EmpForm.value.assigns;

    addArray.forEach((row: any, index: number) => {
       const startDate = this.formatDate(row.startDate);
       const endDate = this.formatDate(row.endDate);
      formData.append(`assigns[${index}][employee]`, row.employee);
      formData.append(`assigns[${index}][note]`, row.note);
      formData.append(`assigns[${index}][startDate]`, startDate);
      formData.append(`assigns[${index}][endDate]`, endDate);
      formData.append(`assigns[${index}][assignment_status]`, row.status);
    });
    console.log('FormData to be sent:', formValue);

    this.dataService.insertTask(formData).subscribe((data) => {
      const status = data[0].status;
      const msg = data[0].message;
      if (status === 1) {
        Swal.fire({
          icon: 'success',
          title: msg,
          toast: true,
          position: 'top-end',
          timer: 6000,
          timerProgressBar: true,
          showConfirmButton: false
        });
        location.reload();
      } else {
         Swal.fire({
          icon: 'error',
          title: msg,
          toast: true,
          position: 'top-end',
          timer: 6000,
          timerProgressBar: true,
          showConfirmButton: false
        });
      }
    });
  }
 formatDate(date: any): string {
    if (!date) return '';
    const d = new Date(date);
    const month = ('0' + (d.getMonth() + 1)).slice(-2); // zero-padded month
    const day = ('0' + d.getDate()).slice(-2); // zero-padded day
    return `${d.getFullYear()}-${month}-${day}`; // YYYY-MM-DD
  }
  fetchTask() {
    this.id = this.route.snapshot.params['id'];
    
    this.dataService.fetchTask(this.id).subscribe((response) => {
      this.tasks = response[0];
      // console.log(this.tasks);
      this.dataSource.data = response[0];
      this.dataSource.paginator = this.paginator;
       this.dataSource.filterPredicate = (data: any, filter: string) => {
        return data.Name.toLowerCase().includes(filter);
      };
    });
  }
  applySearchFilter() {
  this.dataSource.filter = this.searchKey.trim().toLowerCase();
  }
  clearSearch() {
    this.searchKey = '';
    this.applySearchFilter();
  }
}
