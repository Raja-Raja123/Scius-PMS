import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UserAuthGuard } from './user-auth.guard';
import { UserComponent } from './user.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { DepartmentComponent } from './department/department.component';
import { SubdepartmentComponent } from './subdepartment/subdepartment.component';
import { EmployeeRegisterComponent } from './employee-register/employee-register.component';
import { EmployeeDetailsComponent } from './employee-details/employee-details.component';
import { CreateProjectComponent } from './create-project/create-project.component';
import { ProjectdetailsComponent } from './projectdetails/projectdetails.component';
import { ProjectsComponent } from './projects/projects.component';
import { ClientComponent } from './client/client.component';
import { EstmateCatagoryComponent } from './estmate-catagory/estmate-catagory.component';
import { TimesheetComponent } from './timesheet/timesheet.component';
import { AssignTaskComponent } from './assign-task/assign-task.component';

import { ViewTaskemployeeComponent } from './view-taskemployee/view-taskemployee.component';
import { AssignTaskemployeeComponent } from './assign-taskemployee/assign-taskemployee.component';

import { EmpwisetasklistComponent } from './empwisetasklist/empwisetasklist.component';
import { EmpwiseprojectlistComponent } from './empwiseprojectlist/empwiseprojectlist.component';
import { AllprojectlistComponent } from './allprojectlist/allprojectlist.component';
import { TeamtimesheetComponent } from './teamtimesheet/teamtimesheet.component';
import { EmployeeUpdateComponent } from './employee-update/employee-update.component';
import { ChangepasswordComponent } from './changepassword/changepassword.component';
import { PmtimesheetComponent } from './pmtimesheet/pmtimesheet.component';
import { ViewemployeetimesheetComponent } from './viewemployeetimesheet/viewemployeetimesheet.component';
import { UpdateProjectComponent } from './update-project/update-project.component';
import { ProjectreportComponent } from './projectreport/projectreport.component';
import { ProjectreportViewComponent } from './projectreport-view/projectreport-view.component';
import { AttendanceComponent } from './attendance/attendance.component';
import { EmployeeattendanceComponent } from './employeeattendance/employeeattendance.component';
import { OtherstimesheetComponent } from './otherstimesheet/otherstimesheet.component';
import { UpdateprojectmilestoneComponent } from './updateprojectmilestone/updateprojectmilestone.component';
import { UpdateprojectestimationComponent } from './updateprojectestimation/updateprojectestimation.component';
import { GradingmasterComponent } from './gradingmaster/gradingmaster.component';
import { FinancialReportComponent } from './financial-report/financial-report.component';
import { CriticalProjectComponent } from './critical-project/critical-project.component';
import { HierarchyRoutingComponent } from './hierarchy-routing/hierarchy-routing.component';
import { ReporteeTimesheetComponent } from './reportee-timesheet/reportee-timesheet.component';
import { ChangeRequestComponent } from './change-request/change-request.component';
import { GreatHRemplistComponent } from './great-hremplist/great-hremplist.component';
import { GradenamemasterComponent } from './gradenamemaster/gradenamemaster.component';
import { TimesheetComparisonComponent } from './timesheet-comparison/timesheet-comparison.component';
import { LeavecategoryComponent } from './leavecategory/leavecategory.component';
import { ApplyLeaveComponent } from './apply-leave/apply-leave.component';
import { AllLeavesComponent } from './all-leaves/all-leaves.component';
import { HolidayComponent } from './holiday/holiday.component';
import { HolidaylistComponent } from './holidaylist/holidaylist.component';
import { PrivacypolicyComponent } from './privacypolicy/privacypolicy.component';
import { NoteSheetComponent } from './note-sheet/note-sheet.component';
import { TicketsComponent } from './tickets/tickets.component';
import { InvoiceComponent } from './invoice/invoice.component';
import { InvoicePreviewComponent } from './invoice-preview/invoice-preview.component';


const routes: Routes = [
  {
    path: '',
    component: UserComponent,
    children: [
      {
        path: 'Dashbord',
        component: DashboardComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Invoice',
        component: InvoiceComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'invoice-preview/:id',
        component: InvoicePreviewComponent
      },
      {
        path: 'Department',
        component: DepartmentComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Subdepartment',
        component: SubdepartmentComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Register-Employee',
        component: EmployeeRegisterComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'employeedetails/:id',
        component: EmployeeDetailsComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'employeeupdate/:id',
        component: EmployeeUpdateComponent,
        canActivate: [UserAuthGuard],
      },

      {
        path: 'Create-project',
        component: CreateProjectComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Projects',
        component: ProjectsComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Projectdetails/:id',
        component: ProjectdetailsComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Client',
        component: ClientComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Estimate-Catagory',
        component: EstmateCatagoryComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Timesheet',
        component: TimesheetComponent,
        canActivate: [UserAuthGuard],
      },

      {
        path: 'Assign-Task',
        component: AssignTaskComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Task/:id',
        component: AssignTaskemployeeComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Task-Details',
        component: ViewTaskemployeeComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'All-Employees',
        component: EmpwiseprojectlistComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'All-Tasks',
        component: EmpwisetasklistComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'All-Projects',
        component: AllprojectlistComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Team-Timesheets',
        component: TeamtimesheetComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'PM-Timesheets',
        component: PmtimesheetComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Change-Password',
        component: ChangepasswordComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Employee-Timesheet',
        component: ViewemployeetimesheetComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'updateproject/:id',
        component: UpdateProjectComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'milestone-update/:id',
        component: UpdateprojectmilestoneComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'estimation-update/:id',
        component: UpdateprojectestimationComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Project-Report',
        component: ProjectreportComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Project-Report-view/:id',
        component: ProjectreportViewComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Financial-Report',
        component: FinancialReportComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Critical-Project-Report',
        component: CriticalProjectComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Attendance',
        component: AttendanceComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Employee-Attendance',
        component: EmployeeattendanceComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Grading-Master',
        component: GradingmasterComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Gradename-Master',
        component: GradenamemasterComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Reporting-Hierarchy',
        component: HierarchyRoutingComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Reportee-Timesheet',
        component: ReporteeTimesheetComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Change-Request',
        component: ChangeRequestComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Timesheet-Comparison',
        component: TimesheetComparisonComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Leave-category',
        component: LeavecategoryComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Holiday-Master',
        component: HolidayComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Apply-Leave',
        component: ApplyLeaveComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Manage-Leaves',
        component: AllLeavesComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'AllTimesheet',
        component: OtherstimesheetComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Holidaylist',
        component: HolidaylistComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'Privacypolicy',
        component: PrivacypolicyComponent,

      },
      {
        path: 'notesheet',
        component: NoteSheetComponent,
        canActivate: [UserAuthGuard],
      },
      {
        path: 'tickets',
        component: TicketsComponent,
        canActivate: [UserAuthGuard],
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class UserRoutingModule { }
