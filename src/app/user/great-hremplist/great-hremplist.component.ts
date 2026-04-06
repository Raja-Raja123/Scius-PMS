import { Component, Inject, ViewChild } from '@angular/core';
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
import { GreythrService } from '../greythr.service';
@Component({
  selector: 'app-great-hremplist',
  templateUrl: './great-hremplist.component.html',
  styleUrls: ['./great-hremplist.component.css']
})
export class GreatHRemplistComponent {
@ViewChild(MatPaginator) paginator!: MatPaginator;
  imgUrl = Url.imgUrl;
  message: any;
  EmpForm!: FormGroup;
  selectedFileNames: string[] = [];
  selectFile: any;
  selectFilephoto: any;
  selectFiledocument: any;
  submitted = false;
  showyesdiv = true;
  result: any;
  status: any;
  msg: any;
  validatormsggshow: any;
  visible: boolean = true;
  searchQuery: string = '';
  organization: any;
  bloodgrps: any;
  designations: any;
  grades: any;
  searchKey: string = '';
  filteredEmployees: any[] = [];
  paginatedEmployees: any[] = [];
  departments: any;
  pageSize = 10;
  pageIndex = 0;
  length = 0;
  constructor(
    private fb: FormBuilder,
    private dataService: UserserviceService,
    private router: Router,
    private dateAdapter: DateAdapter<Date>,
    private greythr: GreythrService
  ) {
    this.dateAdapter.setLocale('en-GB');
  }
  ngOnInit() {
    
    this.dataSource.paginator = this.paginator;
    this.fetchapitoken();
    this.fetchEmployeedata();
   
   
  }

  displayedColumns: string[] = [
    'sno',
    'name',
    'mobile',
    'email',
    'address',
    // 'empid', 
    'designation',

    'action',
  ];
  dataSource: any = [];
  access_token:any;
  onBtnclick() {
    this.visible = !this.visible;
  }
  
  fetchapitoken() {
     this.dataService.getAccessToken().subscribe({
      next: (res) => {
        // console.log('Token Response:', res.access_token);
        this.access_token =res.access_token
      },
      error: (err) => {
        console.error('Error:', err);
      }
    });
  }


  


  getInvalidControls() {
    const invalidControls = [];

    // Iterate over each control in the form
    Object.keys(this.EmpForm.controls).forEach(controlName => {
      const control = this.EmpForm.get(controlName);
      if (control && control.invalid) {
        invalidControls.push(controlName);
      }
    });

    return invalidControls;
  }
 

  private setBackendErrors(errors: any): void {
    Object.keys(errors).forEach((key) => {
      const control = this.EmpForm.get(key);
      if (control) {
        control.setErrors({ backend: errors[key] });
      }
    });
  }
  employees: any;
  fetchEmployeedata() {
    this.dataService.fetchEmployeedata().subscribe((res) => {
      this.employees = res[0] || [];
      this.applyFilters();
      setTimeout(() => {
        this.updatePaginatedData();
      });
    });
  }

  applyFilters() {
    // Step 1: Apply search
    const searchLower = this.searchKey.trim().toLowerCase();
    this.filteredEmployees = this.employees.filter(emp =>
      emp.name?.toLowerCase().includes(searchLower)
    );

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
}
