import { Component, Inject, ViewChild, TemplateRef } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { UserserviceService } from '../userservice.service';
import { DateAdapter } from '@angular/material/core';
import { FormBuilder, FormGroup, Validators, FormArray, AbstractControl, FormControl } from '@angular/forms';
import Swal from 'sweetalert2';
import { Url } from 'src/app/url/url'
import { forkJoin } from 'rxjs';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
declare var bootstrap: any;

@Component({
  selector: 'app-projectdetails',
  templateUrl: './projectdetails.component.html',
  styleUrls: ['./projectdetails.component.css']
})
export class ProjectdetailsComponent {
  projectData: any;
  imgUrl = Url.imgUrl;
  emp_id: any;
  activeTab: string = 'overview';
  teamMembers: any[] = [];
  projectTasks: any[] = [];
  assignManagerForm!: FormGroup;
  ProjectchangeForm!: FormGroup;
  // managers: any;
  estimationData: any;
  validatormsggshow: any;
  role: any;
  resourceForm!: FormGroup;
  estimationForm: FormGroup;
  deliverableForm!: FormGroup;
  expenseForm!: FormGroup;
  timesheetdata: any;
  catagories: any;
  resourceCategories: any;
  notresourceCategories: any;
  employees: any;
  contractcost: any;
  projectEndDate: any;
  managerSearch: string = '';
  changestatus: any;
  // filteredManagers: any[] = [];
  // managerControl = new FormControl();
  filteredManagers$: Observable<any[]>;

  managers: any[] = [];

  constructor(
    private fb: FormBuilder,
    private dataService: UserserviceService,
    private router: Router,
    private route: ActivatedRoute,
    private dateAdapter: DateAdapter<Date>,
    private dialog: MatDialog,
  ) {
    this.dateAdapter.setLocale('en-GB');
  }

  ngOnInit() {
    const id = this.route.snapshot.params['id'];
    const empid = localStorage.getItem('empid');

    this.assignManagerForm = this.fb.group({
      employee_id: new FormControl(null, Validators.required),
      note: [''],
    });
    this.ProjectchangeForm = this.fb.group({
      // employee_id: ['', Validators.required],
      note: ['', Validators.required],
    });
    forkJoin({
      project: this.dataService.fetchProjectbyId(id, empid),
      categories: this.dataService.fetchestimateCategory()
    }).subscribe(({ project, categories }) => {
      this.projectData = project[0][0];
      this.teamMembers = project[0].team || [];
      this.projectTasks = project[0].tasks || [];
      this.contractcost = this.projectData.contract_value;
      //  this.projectEndDate = this.projectData?.contract_start_date;
      // this.projectStartDate = this.projectData?.contract_end_date;
      this.budgetstatus = this.projectData?.estimation_status;
      //  this.changestatus = this.projectData?.project_change_status;
      this.role = this.projectData?.project_employee_role;
      if (this.role == null) {
        this.role = localStorage.getItem('role');

      }

      this.catagories = categories[0];
      this.resourceCategories = this.catagories.filter(
        (cat: any) => cat.category_name.toLowerCase() === 'resource'
      );
      this.notresourceCategories = this.catagories.filter(
        (cat: any) => cat.category_name.toLowerCase() !== 'resource'
      );


      this.addResourceRow();
      this.deliverableForm.get('PMendDate')?.valueChanges.subscribe((selectedEndDate: Date) => {
        if (selectedEndDate && this.projectEndDate && selectedEndDate > this.projectEndDate) {
          this.deliverableForm.get('PMendDate')?.setErrors({ invalidEndDate: true });
        } else {
          const control = this.deliverableForm.get('PMendDate');
          if (control?.hasError('invalidEndDate')) {
            control.setErrors(null);
          }
        }
      });
    });

    this.fetchTeam();
    this.fetchManagers();
    this.fetchEstimationdata();
    this.fetchDeliverableddata();
    this.fetchpojectwiseEmployee();
    this.fetchprojectTimesheet();
    this.fetchReosurcedata();
    this.resourceForm = this.fb.group({
      resources: this.fb.array([]),
    });


    this.estimationForm = this.fb.group({
      estimations: this.fb.array([]),
      notes: [''],
      grandTotal: [{ value: 0, disabled: true }],
      overheadCost: [{ value: 0, disabled: true }],
      originalContractValue: [''],
      totalcost: ['']
    });
    this.addRow();

    this.deliverableForm = this.fb.group({
      PMoverview: [''],
      PMstartDate: [''],
      PMendDate: [''],
      milestones: this.fb.array([this.createMilestoneRow()]),
      totalPercentage: [0]
    });

    this.expenseForm = this.fb.group({
      expenses: this.fb.array([]),
      exnotes: [''],
      exgrandTotal: [{ value: 0, disabled: true }],
      originalContractValue: [''],
    });
    this.addexpenseRow();
    this.fetchprojectcategory();
    this.fetchProjectExpensedata();
    this.fetchProjectestimateExpensedata();

  }

  onTabClick(tab: string) {
    this.activeTab = tab;
  }
  fetchProjectDetails() {
    const id = this.route.snapshot.params['id'];
    const empid = localStorage.getItem('empid');
    this.dataService.fetchProjectbyId(id, empid).subscribe((noticeres) => {
      this.projectData = noticeres[0][0];
      this.teamMembers = noticeres[0].team || [];
      this.projectTasks = noticeres[0].tasks || [];
      this.contractcost = this.projectData.contract_value;
      this.projectEndDate = this.projectData?.contract_end_date;
      this.budgetstatus = this.projectData?.estimation_status;
      this.deliverableForm.get('PMendDate')?.valueChanges.subscribe((selectedEndDate: Date) => {
        if (selectedEndDate && this.projectEndDate && selectedEndDate > this.projectEndDate) {
          this.deliverableForm.get('PMendDate')?.setErrors({ invalidEndDate: true });
        } else {
          const control = this.deliverableForm.get('PMendDate');
          if (control?.hasError('invalidEndDate')) {
            control.setErrors(null);
          }
        }
      });
    });
  }
  fetchManagers() {
    const id = this.route.snapshot.params['id'];

    this.dataService.fetchManagers(id).subscribe((noticeres: any) => {
      this.managers = noticeres[0] || [];

      this.filteredManagers$ = this.managerControl.valueChanges.pipe(
        startWith(''),
        map((value: any) => this.convertValueToName(value)),
        map((name: string) =>
          name ? this._filterManagers(name) : this.managers.slice()
        )
      );
    });
  }
  private convertValueToName(value: any): string {
    if (!value) return '';

    if (typeof value === 'string') {
      return value;
    }

    if (typeof value === 'number') {
      const emp = this.managers.find((e: any) => e.id === value);
      return emp ? emp.name : '';
    }

    if (typeof value === 'object' && value.name) {
      return value.name;
    }

    return '';
  }

  private _filterManagers(value: string): any[] {
    const filterValue = value.toLowerCase();

    return this.managers.filter((manager: any) =>
      manager.name.toLowerCase().includes(filterValue)
    );
  }

  // displayManager(manager: any): string {
  //   return manager && manager.name ? manager.name : '';
  // }
  displayManager = (manager: any): string => {
    if (!manager) {
      return '';
    }

    // If its already an object
    if (typeof manager === 'object') {
      return `${manager.name} (${manager.emp_id})`;
    }

    // If its an ID, find it
    const emp = this.managers?.find((e: any) => e.id === manager);
    return emp ? `${emp.name} (${emp.emp_id})` : '';
  };
  get managerControl(): FormControl {
    return this.assignManagerForm.get('employee_id') as FormControl;
  }
  onManagerSelected(manager: any) {
    console.log(manager);
    this.assignManagerForm.patchValue({
      employee_id: manager.id
    });
  }


  deleteProject(id: any) {
    if (confirm('Do you want to delete this employee?')) {
      const data = localStorage.getItem('organization');
      this.dataService.deleteProject(id).subscribe((data) => {
        const status = data[0].status;
        const msg = data[0].msg;
        if (status === 1) {

          Swal.fire({
            icon: 'success',
            title: this.msg,
            toast: true,
            position: 'top-end',
            timer: 3000,
            timerProgressBar: true,
            showConfirmButton: false
          });
          this.router.navigate(['employee']);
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
  }
  // fetchExpensecatagory() {
  //   this.dataService.fetchestimateCategory().subscribe((noticeres) => {
  //     this.catagories = noticeres[0];
  //     this.resourceCategories = this.catagories.filter(
  //       (cat: any) => cat.category_name.toLowerCase() === 'resource'
  //     );
  //   });
  // }

  showProjectReviseModal = false;
  projectReviseNote = '';
  selectedProjectId: number | null = null;

  openProjectReviseModal(projectId: number) {
    this.selectedProjectId = projectId;
    this.projectReviseNote = '';
    this.showProjectReviseModal = true;
  }

  closeProjectReviseModal() {
    this.showProjectReviseModal = false;
  }

  submitProjectRevise() {
    if (!this.projectReviseNote.trim()) {
      Swal.fire({
        icon: 'error',
        title: 'Please enter a note before submitting.',
        toast: true,
        position: 'top-end',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false
      });
      return;
    }

    if (this.selectedProjectId) {
      this.updateProjectStatus(2, this.projectReviseNote);
    }

    this.closeProjectReviseModal();
  }
  updateProjectStatus(status: number, note?: string) {
    const project_id = this.route.snapshot.params['id'];
    const payload = {
      project_id,
      status,
      projectReviseNote: note || ''
    };

    this.dataService.approveProjectmd(payload.project_id, payload.status, payload.projectReviseNote).subscribe((data) => {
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
        this.fetchProjectDetails();
      } else if (this.status == 0) {
        Swal.fire({
          icon: 'error',
          title: 'Please enter a note before submitting.',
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

  openAssignManagerDialog(templateRef: TemplateRef<any>) {
    this.dialog.open(templateRef, {
      width: '600px'
    });
  }

  status: any;
  msg: any;
  saveAssignManager() {
    if (this.assignManagerForm.valid) {
      const id = this.route.snapshot.params['id'];
      const formData = new FormData();

      // Append form fields manually
      formData.append('project_id', id);
      formData.append('employee_id', this.assignManagerForm.value.employee_id);
      formData.append('assignment_note', this.assignManagerForm.value.note);
      this.dataService.assignManager(formData).subscribe((data) => {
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

          this.fetchProjectDetails();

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

      this.dialog.closeAll();
    }
    else {
      // console.log(this.assignManagerForm.value);
      const invalidControls = [];
      Object.keys(this.assignManagerForm.controls).forEach(controlName => {
        const control = this.assignManagerForm.get(controlName);
        if (control.enabled && control.invalid) {
          invalidControls.push(controlName);
        }
      });

      if (invalidControls.length > 0) {
        alert(invalidControls.join(', ') + " input is invalid!");
        return;
      }
    }
  }



  notes: any;
  grandtotal: any;
  budgetstatus: any;
  overhead: any;
  profit: any;
  totalprojectcost: any;
  revisenote: any;
  fetchEstimationdata() {
    const id = this.route.snapshot.params['id'];
    this.dataService.fetchEstimationdata(id).subscribe((noticeres) => {
      this.estimationData = noticeres[0];
      this.grandtotal = this.estimationData[0]?.grand_total;
      this.overhead = this.estimationData[0]?.overhead_cost;
      // this.overhead = +(this.grandtotal * 0.30).toFixed(2);
      this.notes = this.estimationData[0]?.notes;

      this.revisenote = this.estimationData[0]?.revise_note;
      this.totalprojectcost = Number(this.grandtotal) + Number(this.overhead);
      this.profit = Number(this.contractcost) - Number(this.totalprojectcost);

    });
  }
  fetchprojectTimesheet() {
    const id = this.route.snapshot.params['id'];
    this.dataService.fetchprojectTimesheet(id).subscribe((noticeres) => {
      this.timesheetdata = noticeres[0];
    });
  }
  updateBudgetStatus(status: number, note?: string) {
    const project_id = this.route.snapshot.params['id'];
    const employee_id = localStorage.getItem('empid');

    const payload = {
      project_id,
      employee_id,
      status,
      revisenote: note || ''
    };

    this.dataService.updateBudgetStatus(payload.project_id, payload.employee_id, payload.status, payload.revisenote).subscribe((data) => {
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
        this.fetchProjectDetails();
        this.fetchEstimationdata();
        this.fetchpojectwiseEmployee();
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
  showReviseModal = false;
  reviseNote = '';

  openReviseModal() {
    this.reviseNote = '';
    this.showReviseModal = true;
  }

  closeReviseModal() {
    this.showReviseModal = false;
  }

  submitRevise() {
    if (!this.reviseNote.trim()) {
      Swal.fire({
        icon: 'error',
        title: 'Please enter a note before submitting.',
        toast: true,
        position: 'top-end',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false
      });
      return;
    }

    this.updateBudgetStatus(2, this.reviseNote);
    this.closeReviseModal();
  }

  filteredEmployees: any[][] = [];
  showEmpDropdown: boolean[] = [];


  fetchTeam() {
    const id = this.route.snapshot.params['id'];
    this.dataService.fetchTeam(id).subscribe((res) => {
      this.employees = res[0];
    });
  }
  getEmployeeDisplay(index: number): string {
    const empId = this.resourceControls.at(index).get('employee')?.value;
    const emp = this.employees.find(e => e.id === empId);
    return emp ? `${emp.name} (${emp.emp_id},${emp.department_short_name})` : '';
  }

  selectEmployee(emp: any, index: number) {
    this.resourceControls.at(index).get('employee')?.setValue(emp.id);
    this.showEmpDropdown[index] = false;

    this.onEmployeeSelect(index); // keep your existing logic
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


  get resourceControls(): FormArray {
    return this.resourceForm.get('resources') as FormArray;
  }

  addResourceRow() {
    const isFirstRow = this.resourceControls.length === 0;
    let defaultEmployeeId = '';

    if (isFirstRow && this.projectData?.pm_assign_id) {

      defaultEmployeeId = this.projectData.pm_assign_id;
    }
    const resourceCategory = this.resourceCategories.find(
      (c: any) => c.category_name.toLowerCase() === 'resource'
    );
    const maxDays = this.getProjectMaxDays();
    const group = this.fb.group({
      recategory: [resourceCategory ? resourceCategory.id : ''],
      employee: [defaultEmployeeId],
      task: [''],
      salary_grade_id: [''],
      salaryGrade: [''],
      start_date: [''],
      end_date: [''],
      days: [0, [
        Validators.required,
        Validators.min(1),
        Validators.max(maxDays) // 👈 MAX DAYS APPLIED
      ]],
    });
    group.get('start_date')?.valueChanges.subscribe(() => {
      this.updateDays(group);
    });

    group.get('end_date')?.valueChanges.subscribe(() => {
      this.updateDays(group);
    });

    // return group;
    this.resourceControls.push(group);

    if (isFirstRow) {
      const index = this.resourceControls.length - 1;
      this.onEmployeeSelect(index);
    }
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
    const employeeId = group.get('employee')?.value;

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

          Swal.fire({
            icon: 'error',
            title: 'Could not fetch daily salary for this employee.',
            toast: true,
            position: 'top-end',
            timer: 3000,
            timerProgressBar: true,
            showConfirmButton: false
          });
        }
      },
      error: (err) => {
        console.error('Error fetching daily salary:', err);
        Swal.fire('Error', 'Something went wrong while fetching salary', 'error');
      }
    });
  }

  submitResourceEstimation() {
    if (!this.resourceForm.valid) {
      alert('invalid');
    }
    if (this.resourceForm.valid) {
      const formData = new FormData();
      const id = this.route.snapshot.params['id'];

      const formValue = this.resourceForm.getRawValue();
      // console.log(formValue);

      formData.append('project_id', id);

      formValue.resources.forEach((row: any, index: number) => {
        formData.append(`resources[${index}][category_id]`, row.recategory);
        formData.append(`resources[${index}][employee_id]`, row.employee);
        formData.append(`resources[${index}][task_name]`, row.task);
        formData.append(`resources[${index}][start_date]`, row.start_date);
        formData.append(`resources[${index}][end_date]`, row.end_date);
        formData.append(`resources[${index}][days]`, row.days);
        formData.append(`resources[${index}][salary_grade]`, row.salary_grade_id);
      });

      this.dataService.saveResourceData(formData).subscribe((data) => {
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
          this.resourceForm.reset();
          this.resourceControls.clear();
          this.addResourceRow();
          this.fetchEstimationdata();
          this.fetchProjectDetails();
          this.fetchReosurcedata();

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
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Please fill out all required fields.',
        toast: true,
        position: 'top-end',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false
      });
    }
  }
  resoucedata: any;
  fetchReosurcedata() {
    const id = this.route.snapshot.params['id'];
    this.dataService.fetchReosurcedata(id).subscribe((noticeres) => {
      this.resoucedata = noticeres[0];
      // console.log(this.resoucedata);
    });
  }

  get estimationControls(): FormArray {
    return this.estimationForm.get('estimations') as FormArray;
  }

  addRow() {

    const group1 = this.fb.group({
      category: [''],
      estimationName: [''],
      amount: [0],
      unit: [''],
      totalAmount: [{ value: 0, disabled: true }],
    });
    this.estimationControls.push(group1);
  }

  removeRow(index: number) {
    this.estimationControls.removeAt(index);
    this.calculateGrandTotal();
  }

  onCategoryChange(index: number) {
    const group = this.estimationControls.at(index) as FormGroup;
    const categoryId = group.get('category')?.value;
    const project_id = this.route.snapshot.params['id'];

    const selectedCategory = this.catagories.find((c: any) => c.id == categoryId);

    if (selectedCategory && selectedCategory.category_name.toLowerCase() === 'resource') {

      group.get('estimationName')?.disable();
      group.get('amount')?.disable();
      group.get('unit')?.disable();

      this.dataService.getResourceTotalAmount(project_id, categoryId).subscribe((res: any) => {
        const totalAmount = res[0][0].total_amount_sum || 0;
        group.get('totalAmount')?.setValue(totalAmount);
        this.calculateGrandTotal();
      });
    } else {

      group.get('estimationName')?.enable();
      group.get('amount')?.enable();
      group.get('unit')?.enable();
      group.get('totalAmount')?.setValue(0);
    }

    this.updateTotal(index);
  }


  updateTotal(index: number) {
    const group = this.estimationControls.at(index) as FormGroup;
    const amount = Number(group.get('amount')?.value) || 0;
    const unit = Number(group.get('unit')?.value) || 1;

    const total = amount * unit;
    group.get('totalAmount')?.setValue(total);

    this.calculateGrandTotal();
  }

  calculateGrandTotal() {
    let total = 0;
    this.estimationControls.controls.forEach((ctrl) => {
      total += Number(ctrl.get('totalAmount')?.value) || 0;
    });
    this.estimationForm.get('grandTotal')?.setValue(total);

    const overhead = total * 0.15;

    this.estimationForm.patchValue({ overheadCost: overhead });
    const originalContractValue = this.contractcost;
    this.estimationForm.patchValue({ originalContractValue: originalContractValue });
    // const profit = originalContractValue - overhead;
    const totalcost = overhead + total;
    this.estimationForm.patchValue({

      totalcost: totalcost
    });
  }

  submitEstimation() {
    if (!this.estimationForm.valid) {
      Swal.fire({
        icon: 'error',
        title: 'Please fill out all required fields.',
        toast: true,
        position: 'top-end',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false
      });
    }
    if (this.estimationForm.valid) {
      const formData = new FormData();
      const id = this.route.snapshot.params['id'];

      const formValue = this.estimationForm.getRawValue();

      formData.append('project_id', id);
      // formData.append('grand_total', formValue.grandTotal.toString());
      // formData.append('overhead_cost', formValue.overheadCost.toString());
      // formData.append('profit', formValue.profit.toString());
      formData.append('notes', formValue.notes || '');
      formData.append('date_time', new Date().toISOString().slice(0, 19).replace('T', ' '));

      formValue.estimations.forEach((row: any, index: number) => {
        formData.append(`estimations[${index}][category_id]`, row.category);
        formData.append(`estimations[${index}][estimation_name]`, row.estimationName || '');
        formData.append(`estimations[${index}][amount]`, row.amount.toString());
        formData.append(`estimations[${index}][unit]`, row.unit.toString());
        formData.append(`estimations[${index}][total_amount]`, row.totalAmount.toString());
      });

      this.dataService.saveBudgetEstimate(formData).subscribe((data) => {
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

          this.estimationForm.reset();
          this.estimationControls.clear();
          this.fetchEstimationdata();
          this.fetchProjectDetails();
          this.addRow();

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
          // Swal.fire('Warning', this.msg, 'warning');
        } else {
          this.validatormsggshow = data[0].ValidationError;
        }
      });
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Please fill out all required fields.',
        toast: true,
        position: 'top-end',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false
      });
    }
  }


  get milestoneControls(): FormArray {
    return this.deliverableForm.get('milestones') as FormArray;
  }

  createMilestoneRow(): FormGroup {
    const group = this.fb.group({
      milestone_name: ['', Validators.required],
      description: [''],
      start_date: ['', Validators.required],
      end_date: ['', Validators.required],
      days: [{ value: 0, disabled: true }],
      percentage: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
      milestone_status: ['0']
    });

    // 👇 Auto-calculate days when dates change
    group.get('start_date')?.valueChanges.subscribe(() => {
      this.updateDays(group);
    });

    group.get('end_date')?.valueChanges.subscribe(() => {
      this.updateDays(group);
    });

    return group;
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

  addMilestone(): void {
    this.milestoneControls.push(this.createMilestoneRow());
  }
  removeMilestone(index: number): void {
    if (this.milestoneControls.length > 1) {
      this.milestoneControls.removeAt(index);
      this.calculateTotalPercentage();
    } else {
      Swal.fire({
        icon: 'error',
        title: 'At least one milestone is required.',
        toast: true,
        position: 'top-end',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false
      });

    }
  }
  totalPercentage: number = 0;

  calculateTotalPercentage(): void {
    const total = this.milestoneControls.controls.reduce((sum, group) => {
      const value = group.get('percentage')?.value || 0;
      return sum + value;
    }, 0);

    this.totalPercentage = total;
    this.deliverableForm.patchValue({ totalPercentage: total });

    if (total > 100) {
      Swal.fire({
        icon: 'error',
        title: 'Total percentage cannot exceed 100%.',
        toast: true,
        position: 'top-end',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false
      });
      // Swal.fire('Warning', 'Total percentage cannot exceed 100%', 'warning');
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

  submitDeliverables(): void {
    if (this.deliverableForm.invalid) {
      // console.log(this.deliverableForm)
      this.deliverableForm.markAllAsTouched();
      return;
    }

    if (this.totalPercentage !== 100) {
      Swal.fire({
        icon: 'error',
        title: `Total milestone percentage must be exactly 100% (Current: ${this.totalPercentage}%)`,
        toast: true,
        position: 'top-end',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false
      });
      return;
    }

    const empid = localStorage.getItem('empid');
    const id = this.route.snapshot.params['id'];

    const formValue = this.deliverableForm.getRawValue();
    const formatDate = (d: any) => {
      if (!d) return '';
      if (typeof d === 'string') return d;
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}`;
    };

    const formData = new FormData();
    formData.append('project_id', id);
    formData.append('pm_overview', formValue.PMoverview || '');
    formData.append('pm_startDate', formatDate(formValue.PMstartDate));
    formData.append('pm_endDate', formatDate(formValue.PMendDate));
    // formData.append('created_by', empid);

    formValue.milestones.forEach((row: any, index: number) => {
      formData.append(`milestones[${index}][milestone_name]`, row.milestone_name || '');
      formData.append(`milestones[${index}][description]`, row.description || '');
      formData.append(`milestones[${index}][start_date]`, row.start_date);
      formData.append(`milestones[${index}][end_date]`, row.end_date);
      formData.append(`milestones[${index}][days]`, row.days);
      formData.append(`milestones[${index}][percentage]`, row.percentage.toString());
      formData.append(`milestones[${index}][milestone_status]`, "0");
    });

    this.dataService.saveProjectDeliverables(formData).subscribe((data) => {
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

        this.deliverableForm.reset();
        this.fetchProjectDetails();
        this.fetchDeliverableddata();
        this.addMilestone();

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
  Deliverableddata: any;
  fetchDeliverableddata() {
    const id = this.route.snapshot.params['id'];
    this.dataService.fetchDeliverablesdata(id).subscribe((noticeres) => {
      this.Deliverableddata = noticeres[0];

    });
  }

  fetchpojectwiseEmployee() {
    const id = this.route.snapshot.params['id'];
    this.dataService.fetchpojectwiseEmployee(id).subscribe((noticeres) => {
      this.teamMembers = noticeres[0];

    });
  }

  get expenseControls(): FormArray {
    return this.expenseForm.get('expenses') as FormArray;
  }

  addexpenseRow() {
    const group = this.fb.group({
      excategory: [''],
      exestimationName: [''],
      date: [''],
      examount: [0],
      exunit: [1],
      extotalAmount: [{ value: 0, disabled: true }],

    });
    this.expenseControls.push(group);
  }

  removeexpenseRow(index: number) {
    this.expenseControls.removeAt(index);
    this.calculateexpenseGrandTotal();
  }

  updateexpenseTotal(index: number) {
    const group = this.expenseControls.at(index) as FormGroup;
    const amount = Number(group.get('examount')?.value) || 0;
    const unit = Number(group.get('exunit')?.value) || 1;

    const total = amount * unit;
    group.get('extotalAmount')?.setValue(total);

    this.calculateexpenseGrandTotal();
  }


  calculateexpenseGrandTotal() {
    let total = 0;
    this.expenseControls.controls.forEach((ctrl) => {
      total += Number(ctrl.get('extotalAmount')?.value) || 0;
    });
    this.expenseForm.get('exgrandTotal')?.setValue(total);
  }
  submitExpense() {
    if (!this.expenseForm.valid) {
      alert('invalid');
    }
    if (this.expenseForm.valid) {
      const formData = new FormData();
      const id = this.route.snapshot.params['id'];

      const formValue = this.expenseForm.getRawValue();

      formData.append('project_id', id);
      formData.append('grand_total', formValue.exgrandTotal.toString());
      formData.append('notes', formValue.exnotes || '');
      // formData.append('date_time', new Date().toISOString().slice(0, 19).replace('T', ' '));

      formValue.expenses.forEach((row: any, index: number) => {
        formData.append(`expenses[${index}][category_id]`, row.excategory);
        formData.append(`expenses[${index}][expense_name]`, row.exestimationName || '');
        formData.append(`expenses[${index}][date]`, row.date || '');
        formData.append(`expenses[${index}][amount]`, row.examount.toString());
        formData.append(`expenses[${index}][unit]`, row.exunit.toString());
        formData.append(`expenses[${index}][total_amount]`, row.extotalAmount.toString());

      });

      this.dataService.submitExpense(formData).subscribe((data) => {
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
          this.expenseForm.reset();
          this.expenseControls.clear();
          this.fetchProjectExpensedata();
          this.addexpenseRow();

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
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Please fill out all required fields.',
        toast: true,
        position: 'top-end',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false
      });
    }
  }
  expensedata: any;
  exgrandtotal: any;
  exnotes: any;
  estmategrandtotal: any;
  exmgrandtotal: any;

  fetchProjectExpensedata() {
    const id = this.route.snapshot.params['id'];
    this.dataService.fetchProjectExpensedata(id).subscribe((noticeres) => {
      this.expensedata = noticeres[0];
      this.exgrandtotal = this.expensedata.reduce((sum: number, item: any) => {
        return sum + parseFloat(item.total_amount || 0);
      }, 0);
      this.exnotes = this.expensedata[0]?.notes;
    });
  }
  categorydata: any;
  fetchprojectcategory() {
    const id = this.route.snapshot.params['id'];
    this.dataService.fetchprojectcategory(id).subscribe((noticeres) => {
      this.categorydata = noticeres[0];

    });
  }
  estimateexpensedata: any;
  fetchProjectestimateExpensedata() {
    const id = this.route.snapshot.params['id'];
    this.dataService.fetchProjectestimateExpensedata(id).subscribe((noticeres) => {
      this.estimateexpensedata = noticeres[0]?.categories;
      this.exmgrandtotal = this.estimateexpensedata.reduce((sum: number, item: any) => {
        const val = parseFloat((item.estimation_total || '0').toString().replace(/,/g, ''));
        return sum + val;
      }, 0);

      this.estmategrandtotal = this.estimateexpensedata.reduce((sum: number, item: any) => {
        const val = parseFloat((item.expense_total || '0').toString().replace(/,/g, ''));
        return sum + val;
      }, 0);
    });
  }
  // dataSource: any = [];
  editIndex: number | null = null;

  editRow(index: number) {
    this.editIndex = index;
    // Copy current status for editing
    this.Deliverableddata[index].newStatus = this.Deliverableddata[index].status;
  }

  cancelEdit() {
    this.editIndex = null;
  }

  saveStatus(row: any, index: number) {
    // console.log(row);
    const updatedStatus = row.newStatus;

    this.dataService.updateMilestone(row.project_id, row.milestone_index, updatedStatus).subscribe({
      next: (res) => {
        // Update local data
        this.Deliverableddata[index].status = updatedStatus;
        this.editIndex = null;
        Swal.fire({
          icon: 'success',
          title: 'Milestone status updated successfully!',
          toast: true,
          position: 'top-end',
          timer: 3000,
          timerProgressBar: true,
          showConfirmButton: false
        });
      },
      error: (err) => {
        Swal.fire('Error', 'Failed to update status', 'error');
      },
    });
  }
  downloadPDF() {
    const id = this.route.snapshot.params['id'];
    this.dataService.downloaddeliverablePDF(id).subscribe(
      (response) => {
        const blob = new Blob([response], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `project_${id}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        Swal.fire({
          icon: 'success',
          title: 'PDF downloaded successfully',
          toast: true,
          position: 'top-end',
          timer: 3000,
          timerProgressBar: true,
          showConfirmButton: false
        });
      },
      (error) => {
        console.error('Error downloading PDF:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error Downloading PDF',
          text: error.message || 'An unexpected error occurred.',
          toast: true,
          position: 'top-end',
          timer: 3000,
          timerProgressBar: true,
          showConfirmButton: false
        });

      }
    );
  }

  openChangerequestDialog(templateRef: TemplateRef<any>) {
    this.dialog.open(templateRef, {
      width: '500px',
      height: '250px'
    });
  }
  sendrequest() {
    const empid = localStorage.getItem('empid');
    if (this.ProjectchangeForm.valid) {
      const id = this.route.snapshot.params['id'];
      const formData = new FormData();

      // Append form fields manually
      formData.append('project_id', id);
      formData.append('pm_id', empid);
      formData.append('change_note', this.ProjectchangeForm.value.note);
      this.dataService.sendprojectChangerequest(formData).subscribe((data) => {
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

          this.fetchProjectDetails();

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

      this.dialog.closeAll();
    }
    else {
      // console.log(this.assignManagerForm.value);
      const invalidControls = [];
      Object.keys(this.assignManagerForm.controls).forEach(controlName => {
        const control = this.assignManagerForm.get(controlName);
        if (control.enabled && control.invalid) {
          invalidControls.push(controlName);
        }
      });

      if (invalidControls.length > 0) {
        alert(invalidControls.join(', ') + " input is invalid!");
        return;
      }
    }
  }
  numberToWords(amount: any): string {

    if (amount === null || amount === undefined || amount === '') {
      return '';
    }

    const num = Number(amount);

    if (isNaN(num)) {
      return '';
    }

    const numStr = num.toFixed(2);

    const [intPart, decimalPart] = numStr.split('.');
    const ones = [
      '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
      'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
      'Seventeen', 'Eighteen', 'Nineteen'
    ];

    const tens = [
      '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'
    ];

    function convert(num: number): string {
      if (num < 20) return ones[num];
      if (num < 100)
        return tens[Math.floor(num / 10)] + (num % 10 ? ' ' + ones[num % 10] : '');
      if (num < 1000)
        return ones[Math.floor(num / 100)] + ' Hundred' + (num % 100 ? ' and ' + convert(num % 100) : '');
      if (num < 100000)
        return convert(Math.floor(num / 1000)) + ' Thousand' + (num % 1000 ? ' ' + convert(num % 1000) : '');
      if (num < 10000000)
        return convert(Math.floor(num / 100000)) + ' Lakh' + (num % 100000 ? ' ' + convert(num % 100000) : '');
      return convert(Math.floor(num / 10000000)) + ' Crore' + (num % 10000000 ? ' ' + convert(num % 10000000) : '');
    }

    // const numStr = amount.toFixed(2);
    // const [intPart, decimalPart] = numStr.split('.');

    const words = convert(parseInt(intPart));

    if (decimalPart && parseInt(decimalPart) > 0) {
      const paiseWords = convert(parseInt(decimalPart));
      return `${words} and ${paiseWords} Paise`;
    }

    return words;
  }


}
