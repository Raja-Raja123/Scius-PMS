import { Component, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormArray } from '@angular/forms';
import { DateAdapter } from '@angular/material/core';
import { MatPaginator } from '@angular/material/paginator';
import { Router, ActivatedRoute } from '@angular/router';
import { UserserviceService } from '../userservice.service';
import { tap } from 'rxjs/operators';
import { Location } from '@angular/common';


import Swal from 'sweetalert2';

@Component({
  selector: 'app-updateprojectestimation',
  templateUrl: './updateprojectestimation.component.html',
  styleUrls: ['./updateprojectestimation.component.css']
})
export class UpdateprojectestimationComponent {
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  role: any;
  projectData: any;
  Deliverableddata: any;
  estimationData: any;
  resoucedata: any;

  grandtotal: any;
  overhead: any;
  totalprojectcost: any;
  notes: any;
  selectedCategory: string | null = null;
  showResourceTable = false;

  resourceForm!: FormGroup;
  resourceCategories: any[] = [];
  employees: any[] = [];

  editIndex: number | null = null;
  status: any;
  msg: any;
  validatormsggshow: any;
  constructor(
    private fb: FormBuilder,
    private dataService: UserserviceService,
    private router: Router,
    private route: ActivatedRoute,
    private dateAdapter: DateAdapter<Date>,
    private location: Location
  ) {
    this.dateAdapter.setLocale('en-GB');
  }

  ngOnInit() {
    this.role = localStorage.getItem('role');
    this.fetchProjectDetails();
    this.fetchDeliverableddata();
    this.fetchEstimationdata().subscribe(() => {
      this.rebuildEstimationForm();
    });

    this.initResourceForm();
    this.fetchCategories();
    this.fetchEmployees();
    this.initEstimationForm();
  }


  fetchProjectDetails() {
    const id = this.route.snapshot.params['id'];
    const empid = localStorage.getItem('empid');
    this.dataService.fetchProjectbyId(id, empid).subscribe((res) => {
      this.projectData = res[0][0];
    });
  }

  // Deliverableddata: any;
  fetchDeliverableddata() {
    const id = this.route.snapshot.params['id'];
    this.dataService.fetchDeliverablesdata(id).subscribe((noticeres) => {
      this.Deliverableddata = noticeres[0];
      // console.log(this.Deliverableddata);

    });
  }

  editMode = false;

  enableEditAll() {
    this.editMode = true;
    this.Deliverableddata.forEach(row => {
      row.newMilestoneName = row.milestone_name;
      row.newDescription = row.description;
      row.newstartdate = row.start_date;
      row.newenddate = row.end_date;
      row.newPercentage = row.percentage;
      row.newdays = row.days;
      row.newStatus = row.milestone_status;
    });
  }

  cancelEdit() {
    this.editMode = false;
  }

  calculateTotalPercentage() {
    return this.Deliverableddata.reduce(
      (sum, row) => sum + Number(row.newPercentage || 0), 0
    );
  }

  saveAll() {
    const total = this.calculateTotalPercentage();

    if (total !== 100) {
      Swal.fire({
        icon: 'error',
        title: 'Total percentage must be 100%',
        text: `Current total: ${total}%`,
        position: 'top-end',
        toast: true,
        timer: 3000,
        showConfirmButton: false
      });
      return;
    }

    const payload = this.Deliverableddata.map(row => ({
      project_id: row.project_id,
      milestone_id: row.id,
      milestone_index: row.milestone_index,
      milestone_name: row.newMilestoneName,
      description: row.newDescription,
      start_date: row.newstartdate,
      end_date: row.newenddate,
      days: row.newdays,
      percentage: row.newPercentage,
      // total_completion_percentage:row.newcompletePercentage,
      milestone_status: row.newStatus
    }));

    this.dataService.updateMilestoneall(payload).subscribe(() => {
      Swal.fire({
        icon: 'success',
        title: 'Updated Successfully',
        position: 'top-end',
        toast: true,
        timer: 3000,
        showConfirmButton: false
      });
      this.editMode = false;
      this.fetchDeliverableddata();
    });
  }

  calculateDaysForRow(row: any): void {
    if (!row.newstartdate || !row.newenddate) {
      row.newdays = 0;
      return;
    }

    const start = new Date(row.newstartdate);
    const end = new Date(row.newenddate);

    if (end < start) {
      row.newdays = 0;

      Swal.fire({
        icon: 'error',
        title: 'End date cannot be earlier than start date',
        toast: true,
        position: 'top-end',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false
      });
      return;
    }

    const diffTime = end.getTime() - start.getTime();
    row.newdays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
  }

  fetchEstimationdata() {
    const id = this.route.snapshot.params['id'];
    return this.dataService.fetchEstimationdata(id).pipe(
      tap((res) => {
        this.estimationData = res[0];
        this.grandtotal = this.estimationData[0]?.grand_total || 0;
        this.overhead = this.estimationData[0]?.overhead_cost || 0;
        this.notes = this.estimationData[0]?.revise_note || '';
        this.totalprojectcost = Number(this.grandtotal) + Number(this.overhead);
      })
    );
  }




  initResourceForm() {
    this.resourceForm = this.fb.group({
      resources: this.fb.array([])
    });
  }

  get resourceControls(): FormArray {
    return this.resourceForm.get('resources') as FormArray;
  }
  catagories: any;
  fetchCategories() {
    this.dataService.fetchestimateCategory().subscribe((noticeres) => {
      this.catagories = noticeres[0];
      // this.catagories = noticeres[0].filter(
      //   (cat: any) => cat.category_name.toLowerCase() !== 'resource'
      // );
      this.resourceCategories = this.catagories.filter(
        (cat: any) => cat.category_name.toLowerCase() === 'resource'
      );

    });
  }

  filteredEmployees: any[][] = [];
  showEmpDropdown: boolean[] = [];
  fetchEmployees() {
    const id = this.route.snapshot.params['id'];
    this.dataService.fetchTeam(id).subscribe((res) => {
      this.employees = res[0];
    });
  }
  selectEmployee(emp: any, index: number) {
    this.resourceControls
      .at(index)
      .get('employee_id')
      ?.setValue(emp.id);

    this.showEmpDropdown[index] = false;
    this.onEmployeeSelect(index);
  }


  getEmployeeDisplay(index: number): string {
    const empId = this.resourceControls
      .at(index)
      .get('employee_id')
      ?.value;

    const emp = this.employees.find(e => e.id == empId);
    return emp ? `${emp.name} (${emp.emp_id},${emp.department_short_name})` : '';
  }

  filterEmployees(value: string, index: number) {
    this.showEmpDropdown[index] = true;

    if (!value) {
      this.filteredEmployees[index] = [...this.employees];
      return;
    }

    const search = value.toLowerCase();
    this.filteredEmployees[index] = this.employees.filter(emp =>
      emp.name.toLowerCase().includes(search) ||
      emp.emp_id.toLowerCase().includes(search)
    );
  }



  viewResource(row: any) {
    const id = this.route.snapshot.params['id'];
    this.dataService.fetchReosurcedata(id).subscribe((res) => {
      this.resoucedata = res[0] || [];
      this.showResourceTable = true;
      this.populateResourceForm();
    });
  }
  isResourceCategory(categoryId: any): boolean {
    if (!categoryId || !this.catagories) return false;
    const category = this.catagories.find(
      (cat: any) => cat.id == categoryId
    );
    return category?.category_name?.toLowerCase() === 'resource';
  }


  openResourceForm() {
    const id = this.route.snapshot.params['id'];
    this.dataService.fetchReosurcedata(id).subscribe((res) => {
      this.resoucedata = res[0] || [];
      this.showResourceTable = true;
      console.log(this.showResourceTable);
      this.populateResourceForm();
    });

  }

  populateResourceForm() {
    this.resourceControls.clear();
    this.filteredEmployees = [];
    this.showEmpDropdown = [];

    if (this.resoucedata?.length) {
      this.resoucedata.forEach((r: any, index: number) => {
        const group = this.fb.group({
          id: [r.id],
          category_id: [r.category_id],
          employee_id: [r.employee_id],
          task: [r.task_name || ''],
          salary_grade_id: [r.salary_grade_id],
          salaryGrade: [r.grade_name],
          start_date: [r.start_date],
          end_date: [r.end_date],
          days: [r.days, [Validators.required, Validators.min(1)]],
        });
        group.get('start_date')?.valueChanges.subscribe(() => {
          this.updateDays(group);
        });

        group.get('end_date')?.valueChanges.subscribe(() => {
          this.updateDays(group);
        });
        this.resourceControls.push(group);


        this.filteredEmployees[index] = [...this.employees];
        this.showEmpDropdown[index] = false;
      });
    } else {
      this.addResourceRow();
    }
  }
 updateDays(group: FormGroup): void {
    const start = group.get('start_date')?.value;
    const end = group.get('end_date')?.value;

    if (start && end) {
      const days = this.calculateDays(start, end);

      if (days <= 0) {
        group.get('days')?.setValue(0);

        Swal.fire({
          icon: 'error',
          title: 'End date must be greater than or equal to start date',
          toast: true,
          position: 'top-end',
          timer: 3000,
          timerProgressBar: true,
          showConfirmButton: false
        });

        return;
      }

      group.get('days')?.setValue(days);
    }
  }
   calculateDays(start: string, end: string): number {
    if (!start || !end) return 0;

    const startDate = new Date(start);
    const endDate = new Date(end);

    if (endDate < startDate) {
      return 0;
    }

    const diffTime = endDate.getTime() - startDate.getTime();
    return Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
  }

  addResourceRow() {

    const resourceCategory = this.resourceCategories.find(
      (c: any) => c.category_name.toLowerCase() === 'resource'
    );


    const group = this.fb.group({
      category_id: [resourceCategory ? resourceCategory.id : ''],
      employee_id: [''],
      task: [''],
      salary_grade_id: [''],
      salaryGrade: [''],
      days: [1, [Validators.required, Validators.min(1)]],
    });


    this.resourceControls.push(group);
  }

  removeResourceRow(index: number) {
    this.resourceControls.removeAt(index);
  }
  getProjectMaxDays(): number {
    if (!this.projectData?.contract_start_date || !this.projectData?.contract_end_date) {
      return 0;
    }

    const start = new Date(this.projectData?.contract_start_date);
    const end = new Date(this.projectData?.contract_end_date);
    // console.log(start);
    const diffTime = end.getTime() - start.getTime();
    return Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
  }
  onDaysChange(index: number) {
    const control = this.resourceControls.at(index).get('days');
    const maxDays = this.getProjectMaxDays();
    console.log(maxDays);
    if (control?.value > maxDays) {
      control.setValue(maxDays);
      control.setErrors({ max: true });

      Swal.fire({
        icon: 'error',
        title: `Days cannot exceed ${maxDays} days!`,
        toast: true,
        position: 'top-end',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false
      });
    }
  }
  onEmployeeSelect(index: number) {
    const group = this.resourceControls.at(index);
    const employeeId = group.get('employee_id')?.value;

    if (!employeeId) {
      return;
    }

    this.dataService.getEmployeeDailySalary(employeeId).subscribe({
      next: (res: any) => {

        if (res) {
          const salaryGrade = res[0][0].grade_name || "";
          const salaryGrade_id = res[0][0].salary_grade_id || 0;

          group.patchValue({ salaryGrade: salaryGrade });
          group.patchValue({ salary_grade_id: salaryGrade_id });
        } else {
          Swal.fire('Error', 'Could not fetch daily salary for this employee', 'error');
        }
      },
      error: (err) => {
        console.error('Error fetching daily salary:', err);
        Swal.fire('Error', 'Something went wrong while fetching salary', 'error');
      }
    });
  }
  submitFinal() {

  }
  submitResourceEstimation() {
    if (this.resourceForm.invalid) {
      this.resourceForm.markAllAsTouched();
      return;
    }

    const projectId = this.route.snapshot.params['id'];
    const payload = {
      project_id: projectId,
      resources: this.resourceForm.value.resources
    };
    this.dataService.EditResourceEstimation(payload).subscribe((data) => {
      this.status = data[0].status;
      this.msg = data[0].message;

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

        this.fetchEstimationdata().subscribe(() => {

          this.rebuildEstimationForm();
          this.showEstimationEdit = true;
          this.showResourceTable = false;
        });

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
      } else {
        this.validatormsggshow = data[0].ValidationError;
      }
    });

  }
  rebuildEstimationForm() {
    this.initEstimationForm(); // clears the old form

    if (!this.estimationData?.length) return;

    this.estimationData.forEach((row: any) => {
      const group = this.fb.group({
        id: [row.id || null],
        category: [row.category_id || ''],
        estimationName: [row.estimation_name || ''],
        amount: [row.amount || 0],
        unit: [row.unit || 1],
        totalAmount: [row.total_amount || 0],
      });
      //  if (this.isResourceCategory(row.category_id)) {
      //   group.disable({ emitEvent: false });
      // }
      this.estimationControls.push(group);
    });

    this.updateTotals();
  }
  // rebuildEstimationForm() {
  //   this.initEstimationForm(); // clears old form

  //   if (!this.estimationData?.length) return;

  //   const project_id = this.route.snapshot.params['id'];

  //   this.estimationData.forEach((row: any, index: number) => {

  //     const group = this.fb.group({
  //       id: [row.id || null],
  //       category: [row.category_id || ''],
  //       estimationName: [row.estimation_name || ''],
  //       amount: [row.amount || 0],
  //       unit: [row.unit || 1],
  //       totalAmount: [row.total_amount || 0],
  //     });

  //     // ✅ IF Resource category → disable whole row & get resource total
  //     if (this.isResourceCategory(row.category_id)) {

  //       group.disable({ emitEvent: false });

  //       this.dataService
  //         .getResourceTotalAmount(project_id, row.category_id)
  //         .subscribe((res: any) => {
  //           const total = res[0][0]?.total_amount_sum || 0;

  //           // Enable only to set value
  //           group.get('totalAmount')?.enable({ emitEvent: false });
  //           group.get('totalAmount')?.setValue(total);
  //           group.get('totalAmount')?.disable({ emitEvent: false });

  //           this.updateTotals();
  //         });

  //     } else {
  //       // normal rows
  //       this.updateTotal(index);
  //     }

  //     this.estimationControls.push(group);
  //   });


  //   this.updateTotals();
  // }

  closeResourceTable() {
    this.showResourceTable = false;
    this.selectedCategory = null;
    this.resourceForm.reset();
    this.resourceControls.clear();
  }
  isCategoryDisabled(i: number, c: any): boolean {
    if (i === 0) return false;
    const resourceCat = this.resourceCategories.find(
      (rc: any) => rc.category_name.toLowerCase() === 'resource'
    );
    return resourceCat?.id === c.id;
  }

  showEstimationEdit = false;

  estimationForm!: FormGroup;
  get estimationControls(): FormArray {
    return this.estimationForm.get('estimations') as FormArray;
  }

  goBack() {
    this.location.back();
  }
  initEstimationForm() {
    this.estimationForm = this.fb.group({
      estimations: this.fb.array([]),
      grandTotal: [0],
      overheadCost: [0],
      totalcost: [0],
    });
  }

  // editEstimation() {
  //   this.showEstimationEdit = true;
  //   this.initEstimationForm();

  //   this.estimationData.forEach((row: any) => {
  //     const group = this.fb.group({
  //       id: [row.id || null],
  //       category: [row.category_id || ''],
  //       estimationName: [row.estimation_name || ''],
  //       amount: [row.amount || 0],
  //       unit: [row.unit || 1],
  //       totalAmount: [row.total_amount || 0],
  //     });


  //     // if (row.category_name?.toLowerCase() === 'resource') {
  //     //   group.disable();
  //     // }

  //     this.estimationControls.push(group);
  //   });

  //   this.updateTotals();
  // }
  editEstimation() {
    this.showEstimationEdit = true;
    this.initEstimationForm();

    this.estimationData.forEach((row: any) => {
      const group = this.fb.group({
        id: [row.id || null],
        category: [row.category_id || ''],
        estimationName: [row.estimation_name || ''],
        amount: [row.amount || 0],
        unit: [row.unit || 1],
        totalAmount: [row.total_amount || 0],
      });

      // ✅ Disable ONLY resource row
      // if (this.isResourceCategory(row.category_id)) {
      //   group.disable({ emitEvent: false });
      // }

      this.estimationControls.push(group);
    });

    this.updateTotals();
  }



  addRow() {
    this.estimationControls.push(
      this.fb.group({
        id: [null],
        category: [''],
        estimationName: [''],
        amount: [0],
        unit: [1],
        totalAmount: [0],
      })
    );
  }

  removeRow(index: number) {
    this.estimationControls.removeAt(index);
    this.updateTotals();
  }

  updateTotal(index: number) {
    const group = this.estimationControls.at(index);
    const amount = +group.get('amount')?.value || 0;
    const unit = +group.get('unit')?.value || 1;
    group.get('totalAmount')?.setValue(amount * unit);
    this.updateTotals();
  }

  updateTotals() {
    const total = this.estimationControls.controls.reduce((sum, group) => {
      return sum + (+group.get('totalAmount')?.value || 0);
    }, 0);

    const overhead = total * 0.15;
    const final = total + overhead;

    this.estimationForm.patchValue({
      grandTotal: total,
      overheadCost: overhead,
      totalcost: final,
    });
  }

  cancelestiEdit() {
    this.showEstimationEdit = false;
  }

  submitEstimation() {
    if (this.estimationForm.invalid) return;

    const payload = this.estimationForm.value;
    // console.log('Submitting estimation:', payload);

    this.dataService.updateEstimation(payload).subscribe((data) => {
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


        this.fetchEstimationdata().subscribe(() => {

          this.rebuildEstimationForm();
          this.showEstimationEdit = false;

        });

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
    // this.dataService.updateEstimation(payload).subscribe({
    //   next: (res) => {
    //     Swal.fire('Success', 'Estimation updated successfully', 'success');
    //     this.showEstimationEdit = false;
    //     this.fetchEstimationdata(); // refresh table
    //   },
    //   error: (err) => {
    //     Swal.fire('Error', 'Failed to update estimation', 'error');
    //   },
    // });
  }

}
