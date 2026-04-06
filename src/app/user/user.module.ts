import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UserRoutingModule } from './user-routing.module';
import { UserComponent } from './user.component';

// MODULE
import { DatePipe } from '@angular/common';
import { WebdatarocksPivotModule } from '@webdatarocks/ngx-webdatarocks';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSidenavModule } from '@angular/material/sidenav';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { MatInputModule } from '@angular/material/input';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatListModule } from '@angular/material/list';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { MatRadioModule } from '@angular/material/radio';
import { MatDialogModule } from '@angular/material/dialog';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSelectModule } from '@angular/material/select';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { AngularEditorModule } from '@kolkov/angular-editor';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { CarouselModule } from 'ngx-owl-carousel-o';
import { MatMenuModule } from '@angular/material/menu';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatCheckboxModule } from '@angular/material/checkbox';

import { DashboardComponent } from './dashboard/dashboard.component';
import { EmployeeRegisterComponent } from './employee-register/employee-register.component';
import { DepartmentComponent } from './department/department.component';
import { SubdepartmentComponent } from './subdepartment/subdepartment.component';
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
import { AllprojectlistComponent } from './allprojectlist/allprojectlist.component';
import { EmpwiseprojectlistComponent } from './empwiseprojectlist/empwiseprojectlist.component';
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
import { MatTreeModule } from '@angular/material/tree';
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

@NgModule({
  declarations: [
    UserComponent,
    DashboardComponent,
    EmployeeRegisterComponent,
    DepartmentComponent,
    SubdepartmentComponent,
    EmployeeDetailsComponent,
    CreateProjectComponent,
    ProjectdetailsComponent,
    ProjectsComponent,
    ClientComponent,
    EstmateCatagoryComponent,
    TimesheetComponent,
    AssignTaskComponent,
    ViewTaskemployeeComponent,
    AssignTaskemployeeComponent,
    EmpwisetasklistComponent,
    AllprojectlistComponent,
    EmpwiseprojectlistComponent,
    TeamtimesheetComponent,
    EmployeeUpdateComponent,
    ChangepasswordComponent,
    PmtimesheetComponent,
    ViewemployeetimesheetComponent,
    UpdateProjectComponent,
    ProjectreportComponent,
    ProjectreportViewComponent,
    AttendanceComponent,
    EmployeeattendanceComponent,
    OtherstimesheetComponent,
    UpdateprojectmilestoneComponent,
    UpdateprojectestimationComponent,
    GradingmasterComponent,
    FinancialReportComponent,
    CriticalProjectComponent,
    HierarchyRoutingComponent,
    ReporteeTimesheetComponent,
    ChangeRequestComponent,
    GreatHRemplistComponent,
    GradenamemasterComponent,
    TimesheetComparisonComponent,
    LeavecategoryComponent,
    ApplyLeaveComponent,
    AllLeavesComponent,
    HolidayComponent,
    HolidaylistComponent,
    PrivacypolicyComponent,
    NoteSheetComponent,
    TicketsComponent,
    InvoiceComponent

  ],
  imports: [
    CommonModule,
    UserRoutingModule,
    MatSidenavModule,
    FormsModule,
    ReactiveFormsModule,
    MatIconModule,
    MatFormFieldModule,
    HttpClientModule,
    MatInputModule,
    MatGridListModule,
    MatListModule,
    MatPaginatorModule,
    MatTableModule,
    MatRadioModule,
    MatDialogModule,
    MatCardModule,
    MatTabsModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    WebdatarocksPivotModule,
    AngularEditorModule,
    NgxChartsModule,
    MatAutocompleteModule,
    CarouselModule,
    MatMenuModule,
    MatCheckboxModule,
    DragDropModule,
    MatTreeModule,
    MatProgressBarModule,
    CommonModule
  ],
  providers: [DatePipe]
})
export class UserModule { }
