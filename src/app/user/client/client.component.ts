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
@Component({
  selector: 'app-client',
  templateUrl: './client.component.html',
  styleUrls: ['./client.component.css']
})
export class ClientComponent {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  imgUrl = Url.imgUrl;
  status: any;
  msg: any;
  message: any;
  validatormsggshow: any;
  visible: boolean = true;
  submitted: any;
  selectedFileNames: any;
  selectFiledocument: any;
  file: any;
  EmpForm!: FormGroup;
  organization: any;
  employees: any;
  memos: any;
  editingId: any;
  cutomerData: any;
  dataSource: any = [];
  ItemCategory: any;
  displayedColumns: string[] = [
    'sno',
    'name',
    'company',
    'mobile',
    'address',
    'pan',
    'gst',
    'email',
    'action',
  ];
  logoUrl: any;
  signatureUrl: any;
  filelogoUrl: any;
  filesignatureUrl: any;
  organizationDatalogo: any;
  organizationDatasignature: any;
  editMode = false;

  editClient: any = {};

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
      // email: ['', [Validators.required, Validators.email]],
      company_name: ['', [Validators.required]],
      mobile: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      address: [''],
      email: ['', [Validators.required, Validators.email]],  // Add this
      pancard: [''],
      gstnumber: [''],
      // notes: [''],
      // terms: [''],
      // dob: [''],
      // company_email: ['', [Validators.email]],
      // company_phone: [
      //   '',
      //   [Validators.pattern(/^\d{10}$/)],
      // ],
      // projectName: [''],
      // projectType: [''],
      // leadSource: [''],
      // expectedPrice: [''],
      // description: [''],
      // billingType: [''],
      doc: [''],
      // workType: ['', [Validators.required]],
    });
    this.fetchCustomer();
  }
  onBtnclick() {
    this.visible = !this.visible;
  }

  coustmerDoc(event: any): void {
    // debugger;
    this.message = [];
    this.selectedFileNames = [];
    this.selectFiledocument = event.target.files[0];
  }
  insertCustomer() {
    if (this.EmpForm.invalid) {
      // alert();
      // console.log(this.EmpForm);
      this.EmpForm.markAllAsTouched();
      return;
    }
    this.organization = localStorage.getItem('organization');
    const formData = new FormData();
    if (this.selectFiledocument) {
      formData.append('doc', this.selectFiledocument);
    }
    formData.append('name', this.EmpForm.value.name);
    formData.append('mobile', this.EmpForm.value.mobile);
    formData.append('company_name', this.EmpForm.value.company_name);
    formData.append('address', this.EmpForm.value.address);
    formData.append('pancard', this.EmpForm.value.pancard);
    formData.append('gst', this.EmpForm.value.gstnumber);
    formData.append('email', this.EmpForm.value.email);
    this.dataService.insertclientmaster(formData).subscribe((data) => {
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
        this.fetchCustomer();
        this.EmpForm.reset();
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
    });
  }


  fetchCustomer() {

    this.dataService.fetchclientmaster().subscribe((noticeres) => {
      this.cutomerData = noticeres[0];
      this.dataSource = noticeres[0];
      this.dataSource = new MatTableDataSource(this.dataSource);
      this.dataSource.paginator = this.paginator;
    });
  }
  isEditing(id: number) {
    return this.editingId === id;
  }

  startEdit(client: any) {
    this.editingId = client.id;
    this.editClient = { ...client };
  }
  cancelEdit() {
    this.editingId = null;
    this.editClient = {};
  }

  saveEdit(id: number) {
    const formData = new FormData();
    formData.append('id', id.toString());
    formData.append('name', this.editClient.name);
    formData.append('company_name', this.editClient.company_name);
    formData.append('mobile', this.editClient.mobile);
    formData.append('address', this.editClient.address);
    formData.append('pan_card', this.editClient.pan_card);
    formData.append('gst_number', this.editClient.gst_number);
    formData.append('email', this.editClient.email);

    this.dataService.updateclientmaster(formData).subscribe((res) => {
      this.status = res[0].status;
      this.msg = res[0].message;

      if (this.status === 1) {
        Swal.fire({
          icon: 'success',
          title: this.msg,
          toast: true,
          position: 'top-end',
          timer: 3000,
          timerProgressBar: true,
          showConfirmButton: false,
        });

        this.fetchCustomer();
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
    });
  }

  deletetCustomer(id: any) {
    if (confirm('Do you want to delete this ?')) {
      // const data = localStorage.getItem('organization');
      this.dataService.deleteclientmaster(id).subscribe((data) => {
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
          this.fetchCustomer();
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
