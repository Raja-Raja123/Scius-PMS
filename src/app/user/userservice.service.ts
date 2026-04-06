import { Injectable, Output, EventEmitter } from '@angular/core';
import { first, map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs/internal/Observable';
import { Url } from 'src/app/url/url';
import { HttpHeaders } from '@angular/common/http';
@Injectable({
  providedIn: 'root',
})
export class UserserviceService {
  constructor(private httpClient: HttpClient) { }
  baseUrl: string = Url.Url;


  //--------------------------------------------------//
  login(email: string, password: string) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/login`, { email, password })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  insertDepartmentmasterUrl: string = Url.Url + '/department';
  updateDepartmentmasterUrl: string = Url.Url + '/department/update';
  fetchDepartmentmasterUrl: string = Url.Url + '/department';
  deleteDepartmentmasterUrl: string = Url.Url + '/department/delete';

  insertDepartmentmaster(data: any): Observable<any> {
    return this.httpClient.post(`${this.insertDepartmentmasterUrl}`, data);
  }
  updateDepartmentmaster(data: any): Observable<any> {
    return this.httpClient.post(`${this.updateDepartmentmasterUrl}`, data);
  }
  fetchDepartmentmaster() {
    return this.httpClient
      .get<any>(`${this.fetchDepartmentmasterUrl}`)
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  deleteDepartmentmaster(id: any) {
    return this.httpClient
      .post<any>(`${this.deleteDepartmentmasterUrl}`, { id })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  insertSubdeptmaster(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/subdepartments/store`, data);
  }
  updateSubdeptmaster(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/subdepartments/update`, data);
  }
  fetchSubdeptmaster() {
    return this.httpClient
      .get<any>(`${this.baseUrl}/subdepartments`)
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  deleteSubdeptmaster(id: any) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/subdepartments/delete`, { id })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  fetchsubdeptbydeptUrl: string = Url.Url + '/department/sub';
  fetchsubdeptbydept(department_id: any) {
    return this.httpClient
      .post<any>(`${this.fetchsubdeptbydeptUrl}`, { department_id })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }


  insertEmpUrl: string = Url.Url + '/employees';
  fetchEmployeeUrl: string = Url.Url + '/employees';
  insertEmployee(data: any): Observable<any> {
    return this.httpClient.post(`${this.insertEmpUrl}`, data);
  }
  updateEmployee(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/employees/update`, data);
  }
  deleteEmployee(id: any) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/employees/delete`, { id })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  fetchEmployeedata() {
    return this.httpClient.get<any>(`${this.fetchEmployeeUrl}`,).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  fetchEmployeedetails(id: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/employees/show`, { id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  updateReportingManager(employee_id: any, reporting_id: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/assign-reporting`, { employee_id, reporting_id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  fetchhierarchy() {
    return this.httpClient.get<any>(`${this.baseUrl}/employees/levels`,).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  fetchallEmployees(department_id: any, subdepartment_id: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/employees/fetch`, { department_id, subdepartment_id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }

  //-------------------------------------------------------BD--------------------------------------------------//
  insertProjectUrl = Url.Url + '/projects/store';
  fetchProjectUrl = Url.Url + '/projects';
  fetchProjectbyIdUrl = Url.Url + '/projects/show';
  insertProject(data: any): Observable<any> {
    return this.httpClient.post(`${this.insertProjectUrl}`, data);
  }
  fetchProject(empid: any) {
    return this.httpClient.post<any>(`${this.fetchProjectUrl}`, { empid }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  fetchProjectbyId(id: any, employee_id: any) {
    return this.httpClient.post<any>(`${this.fetchProjectbyIdUrl}`, { id, employee_id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  deleteProject(id: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/projects/delete`, { id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  insertclientmaster(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/clients`, data);
  }
  updateclientmaster(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/clients/update`, data);
  }
  fetchclientmaster() {
    return this.httpClient
      .get<any>(`${this.baseUrl}/clients`)
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  deleteclientmaster(id: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/clients/delete`, { id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }

  updateProject(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/projects/update`, data);
  }
  //-------------------------------MD-------------------------------------------------------------//
  fetchManagersUrl: string = Url.Url + '/projects/fetchpm';
  fetchManagers(project_id: any) {
    return this.httpClient.post<any>(`${this.fetchManagersUrl}`, { project_id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  approveProjectmdUrl: string = Url.Url + '/projects/approve';
  approveProjectmd(project_id: any, status: any, projectReviseNote: any) {
    return this.httpClient.post<any>(`${this.approveProjectmdUrl}`, { project_id, status, projectReviseNote }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  assignManagerUrl: string = Url.Url + '/projects/assign-pm';
  assignManager(data: any): Observable<any> {
    return this.httpClient.post(`${this.assignManagerUrl}`, data);
  }
  fetchEstimationdataUrl: string = Url.Url + '/estimations/show';
  fetchEstimationdata(project_id: any) {
    return this.httpClient.post<any>(`${this.fetchEstimationdataUrl}`, { project_id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  updateBudgetStatusUrl: string = Url.Url + '/estimations/approve-effort';
  updateBudgetStatus(project_id: any, employee_id: any, status: any, revisenote: any) {
    return this.httpClient.post<any>(`${this.updateBudgetStatusUrl}`, { project_id, employee_id, status, revisenote }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  fetchallempprojects(department_id: any, subdepartment_id: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/project-assigns/team`, { department_id, subdepartment_id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  fetchallprojects() {
    return this.httpClient.get<any>(`${this.baseUrl}/project-assigns/projectpm`).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  fetchProjectestimateExpensedata(project_id: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/compareExpenses`, { project_id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  fetchProjectchange() {
    return this.httpClient.get<any>(`${this.baseUrl}/projects/pmchanges/index`).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  AcceptProjectchange(status: number, id: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/projects/pmchanges/ceo-approve`, { status, id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  getallemployeeTimesheetData(employee_id: any, year: any, month: any) {
    return this.httpClient.post(`${this.baseUrl}/fetch-timesheet`, { employee_id, year, month });
  }
  //-------------------------------------------------------------------------------------------------------------//
  //----------------------------------------------------PM---------------------------------------------------------//
  fetchestimateCategory() {
    return this.httpClient.get<any>(`${this.baseUrl}/category`).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  insertestimateCategory(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/category/store`, data);
  }
  updateestimateCategory(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/category/update`, data);
  }
  deleteestimateCategory(id: any) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/category/delete`, { id })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  saveBudgetEstimate(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/estimations/store`, data);
  }
  fetchEmployee() {
    return this.httpClient.get<any>(`${this.baseUrl}/employees`).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  getEmployeeDailySalary(emp_id: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/employees/daily-wages`, { emp_id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  fetchTeam(project_id: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/employees/filter-emp`, { project_id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  saveProjectDeliverables(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/milestones/create`, data);
  }
  fetchDeliverablesdata(project_id: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/milestones/show`, { project_id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  fetchpojectwiseEmployee(project_id: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/estimations/fetchemp`, { project_id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  insertTask(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/project-assigns/store`, data);
  }
  updateTask(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/project-assigns/update`, { data });
  }
  fetchTask(project_id: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/project-assigns`, { project_id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  approveTimesheets(data: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/timesheets/approve`, { data }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  getTimesheets(project_id: any, pm_id: any, employee_id: any, start_date: any, end_date: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/timesheets/pm/employee-timesheets`, { project_id, pm_id, employee_id, start_date, end_date }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  getpmEmployees(employee_id: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/timesheets/pm`, { employee_id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  getprojectEmployees(project_id: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/project-employees`, { project_id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  getpmTimesheets(project_id: any, hr_id: any, employee_id: any, start_date: any, end_date: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/timesheets/hr/employee-timesheets`, { project_id, hr_id, employee_id, start_date, end_date }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  approvepmTimesheets(data: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/timesheets/approve/hr`, { data }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  fetchProjectsPM(id: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/pm-projects`, { id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  updateMilestone(project_id: any, milestone_index: any, status: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/milestones/update`, { project_id, milestone_index, status }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }

  saveResourceData(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/Resource/store`, data);
  }
  EditResourceEstimation(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/Resource/update`, data);
  }
  fetchReosurcedata(project_id: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/projects/getresources`, { project_id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  getResourceTotalAmount(project_id: any, category_id: any,) {
    return this.httpClient.post<any>(`${this.baseUrl}/projects/resources-total`, { project_id, category_id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  updateEstimation(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/estimations/update`, data);
  }
  updateMilestoneall(data: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/milestones/edit`, { data }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  downloaddeliverablePDF(project_id: any) {
    return this.httpClient.post(
      `${this.baseUrl}/project-report/download`,
      { project_id },
      {
        responseType: 'blob',
      }
    );
  }
  sendprojectChangerequest(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/projects/change/add`, data);
  }
  getAccessToken() {
    return this.httpClient.get<any>(`${this.baseUrl}/greythr-token`,).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  //-------------------------------------------------------------------------------------------------------------//
  //-------------------------------Employee-----------------------------------------------------------------------//
  submitTimesheet(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/timesheets/store`, data);
  }

  fetchTimesheet(employee_id: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/timesheets/fetch`, { employee_id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  fetchprojectTimesheet(project_id: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/timesheets`, { project_id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  fetchTaskAssign(employee_id: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/project-assigns/empfetch`, { employee_id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  updateTaskstatus(id: any, taskStatus: any, note: any) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/project-assigns/update`, { id, taskStatus, note, })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  verifyCurrentPassword(employee_id: any, old_password: any) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/verify`, { employee_id, old_password })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  updatePassword(id: any, new_password: any, verify_token: any) {

    return this.httpClient
      .post<any>(`${this.baseUrl}/change-password`, { id, new_password, verify_token })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  getSigninStatus(employee_id: any) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/attendance/status`, { employee_id })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }


  attendanceSignin(
    employee_id: any,
    signIn: any,
    lat: any,
    lng: any,
    ipAddress: any
  ) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/attendance/sign-in`, {
        employee_id,
        signIn,
        lat,
        lng,
        ipAddress,
      })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  attendanceSignOut(
    employee_id: any,
    signOut: any,
    lat: any,
    lng: any,
    ipAddress: any
  ) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/attendance/sign-out`, {
        employee_id,
        signOut,
        lat,
        lng,
        ipAddress,
      })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  fetchAttendance(employee_id: any, year: any, month: any) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/attendance/fetch`, { employee_id, year, month })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  insertLeave(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/leave-apply/store`, data);
  }
  fetchleave(employee_id: any) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/leave-apply/show`, { employee_id })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  getotherTimesheets(employee_id: any, date: any,) {
    return this.httpClient.post<any>(`${this.baseUrl}/employees/fetchnullProject`, { employee_id, date }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  approveOtherTimesheet(assigned_by: any, employee_id: any, timesheet_id: any, task_index: any, approvalstatus: any, approvalnote: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/employees/approveNullProject`, { assigned_by, employee_id, timesheet_id, task_index, approvalstatus, approvalnote }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  loadreportees(employee_id: any) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/employees/reportees`, { employee_id })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  getreporteeTimesheetData(employee_id: any, rm_id: any, start_date: any, end_date: any) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/employee/unassigned-project-tasks`, { employee_id, rm_id, start_date, end_date })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  getProjectsByEmployee(employee_id: any) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/get-employee-projects`, { employee_id })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  approveTimesheetsbyRM(data: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/timesheets/approve/rm`, { data }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  fetchProjectfortimesheet(employee_id: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/estimations/approve-estimation-project`, { employee_id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  //--------------------------------------------------Dashboards------------------------------------------------------------//
  selectDashboarddata() {
    return this.httpClient
      .get<any>(`${this.baseUrl}/dashboard`)
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  selectPMDashboarddata() {
    return this.httpClient
      .get<any>(`${this.baseUrl}/dashboard/pm`)
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  selectHRDashboarddata() {
    return this.httpClient
      .get<any>(`${this.baseUrl}/dashboard/hr`)
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  selectBDDashboarddata() {
    return this.httpClient
      .get<any>(`${this.baseUrl}/dashboard/bd`)
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  selectEmpDashboarddata() {
    return this.httpClient
      .get<any>(`${this.baseUrl}/dashboard/employee`)
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  selectFinanceDashboarddata() {
    return this.httpClient
      .get<any>(`${this.baseUrl}/dashboard/finance`)
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  //------------------------------------------------HR----------------------------------------------------------//
  insertleaveCategory(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/leave-category/store`, data);
  }
  updateleaveCategory(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/leave-category/update`, data);
  }
  fetchleaveCategory() {
    return this.httpClient
      .get<any>(`${this.baseUrl}/leave-category`)
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  deleteleaveCategory(id: any) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/leave-category/delete`, { id })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  insertHoliday(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/holidays/store`, data);
  }
  updateHoliday(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/holidays/update`, data);
  }
  fetchHoliday() {
    return this.httpClient
      .get<any>(`${this.baseUrl}/holidays`)
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  deleteHoliday(id: any) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/holidays/delete`, { id })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }

  fetchPMS() {
    return this.httpClient
      .get<any>(`${this.baseUrl}/projects/fetch_pm`)
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  // getallempTimesheetData(year: any, month: any, department_id: any, subdepartment_id: any, employee_id: any) {
  //   return this.httpClient
  //     .post<any>(`${this.baseUrl}/timesheets/monthly`, { year, month, department_id, subdepartment_id, employee_id })
  //     .pipe(
  //       map((Users) => {
  //         return Users;
  //       })
  //     );
  // }
  getallempTimesheetData(year: any, month: any, date: any, department_id: any, subdepartment_id: any, employee_id: any) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/timesheets/monthly`, { year, month, date, department_id, subdepartment_id, employee_id })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  getEmpDetails(employee_id: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/employees/deg`, { employee_id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }

  getPMByProject(project_id: any) {
    return this.httpClient.post(`${this.baseUrl}/projects/pm`, { project_id });
  }
  fetchAllprojects() {
    return this.httpClient.get(`${this.baseUrl}/projects/active`,);
  }

  insertGrademaster(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/salary-grade/store`, data);
  }
  updateGrademaster(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/salary-grade/update`, data);
  }
  fetchGrademaster() {
    return this.httpClient.get(`${this.baseUrl}/salary-grade/index`,);
  }
  getGradesByDepartment(department_id: any) {
    return this.httpClient.post(`${this.baseUrl}/salary-grade/getGradesByDepartment`, { department_id });
  }
  deleteGrademaster(id: any) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/salary-grade/delete`, { id })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  insertGradenamemaster(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/grades/store`, data);
  }
  updateGradenamemaster(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/grades/update`, data);
  }
  fetchGradenamemaster() {
    return this.httpClient.get(`${this.baseUrl}/grades`,);
  }
  deleteGradenamemaster(id: any) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/grades/destroy`, { id })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  getSalaryByDeptAndGrade(department_id: any, salary_grade_id: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/salary-grade/get-max-salary`, {
      department_id,
      salary_grade_id
    });
  }
  resetPassword(employee_id: any, new_password: any) {
    return this.httpClient.post(`${this.baseUrl}/hr/reset-password`, { employee_id, new_password });
  }
  uploadExcel(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/attendance/upload-csv`, data);
  }
  fetchallAttendance(employee_id: any, year: any, month: any, from_date: any, to_date: any) {
    return this.httpClient.post(`${this.baseUrl}/attendance/Allfetch`, { employee_id, year, month, from_date, to_date });
  }
  getallempTimesheetcomaprisonData(employee_id: any, year: any, month: any, status: any) {
    return this.httpClient.post(`${this.baseUrl}/attendance/report`, { employee_id, year, month, status });
  }
  fetchAllleave(employee_id: any) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/leave-apply`, { employee_id })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  updateLeaveStatus(data: any) {
    return this.httpClient.post(`${this.baseUrl}/leave/approve`, data);
  }
  getempTimesheetDetails(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/timesheets/hrshow`, data);
  }
  deletetimesheet(id: any) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/timesheets/delete`, { id })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  //-------------------------------Finance---------------------------------------------------//
  submitExpense(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/project-expenses/store`, data);
  }
  fetchProjectExpensedata(project_id: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/project-expenses`, { project_id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  fetchprojectcategory(project_id: any) {
    return this.httpClient.post<any>(`${this.baseUrl}/project-expenses/catagory`, { project_id }).pipe(
      map((Users) => {
        return Users;
      })
    );
  }
  //---------------------------------------Reports--------------------------------------------------------//
  getallProjectReportdata(year: any) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/projects/by-year`, { year })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  loadFinancialReportdata(department_id: any, subdepartment_id: any) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/finance/report`, { department_id, subdepartment_id })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  loadcriticalProjectReportdata(department_id: any, subdepartment_id: any) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/critical-projects`, { department_id, subdepartment_id })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  fectchprojectreportDetails(project_id: any) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/projects/report`, { project_id })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  downloadPLPDF(project_id: any) {
    return this.httpClient.post(
      `${this.baseUrl}/projects/download-project-report`,
      { project_id },
      {
        responseType: 'blob',
      }
    );
  }
  fetchTimesheetreport(employee_id: any, month: any) {
    return this.httpClient
      .post<any>(`${this.baseUrl}/employees/monthly-summary`, { employee_id, month })
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }
  //--------------------------------------------------------------------------------------------------
  //---------------------------CLIENT-----------------------------------------------------------------

  fetchProjectsForNote() {
    return this.httpClient
      .post<any>(`${this.baseUrl}/projects/notes/projects`, {})
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }

  addNoteSheet(data: any): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/projects/notes/add`, data);
  }

  fetchNoteSheets() {
    return this.httpClient
      .post<any>(`${this.baseUrl}/projects/notes/list`, {})
      .pipe(
        map((Users) => {
          return Users;
        })
      );
  }

  fetchNoteSheetsByProject(projectId: number): Observable<any> {
    const body = { project_id: projectId };
    return this.httpClient
      .post<any>(`${this.baseUrl}/projects/notes/list`, body)
      .pipe(
        map((response) => {
          return response;
        })
      );
  }

  fetchClientIssues(): Observable<any> {
    return this.httpClient
      .post<any>(`${this.baseUrl}/projects/client-issues/list`, {})
      .pipe(
        map((response) => {
          return response;
        })
      );
  }

  updateClientIssue(issue_id: number, status: number): Observable<any> {
    return this.httpClient
      .post<any>(`${this.baseUrl}/projects/client-issues/update`, { issue_id, status })
      .pipe(
        map((response) => {
          return response;
        })
      );
  }

  viewClientIssue(issue_id: number): Observable<any> {
    return this.httpClient
      .post<any>(`${this.baseUrl}/projects/client-issues/view`, { issue_id })
      .pipe(
        map((response) => {
          return response;
        })
      );
  }
  updateClientIssueProgress(issue_id: number, issue_progress: number): Observable<any> {
    return this.httpClient
      .post<any>(`${this.baseUrl}/projects/client-issues/update`, { issue_id, issue_progress })
      .pipe(
        map((response) => {
          return response;
        })
      );
  }
  downloadNotesPDF(project_id: number): Observable<Blob> {
    return this.httpClient.post(
      `${this.baseUrl}/projects/notes/download`,
      { project_id },
      {
        responseType: 'blob'
      }
    );
  }

  // invoice
  getInvoiceList(): Observable<any> {
    return this.httpClient
      .post<any>(`${this.baseUrl}/projects/invoice/list`, {})
      .pipe(
        map((response) => {
          return response;
        })
      );
  }

  // ================= VIEW INVOICE =================
  viewInvoice(data: any) {
    return this.httpClient.post<any>(
      `${this.baseUrl}/projects/invoice/view`,
      data
    );
  }
  // ================= CLIENT LIST =================
  getClients(data: any = {}) {
    return this.httpClient.post<any>(
      `${this.baseUrl}/projects/invoice/clients`,
      data
    );
  }

  // ================= PREVIEW NUMBER =================
  getPreview(data: any = {}) {
    return this.httpClient.post<any>(
      `${this.baseUrl}/projects/invoice/preview-number`,
      data
    );
  }

  // ================= CREATE INVOICE =================
  createInvoice(data: any) {
    return this.httpClient.post<any>(
      `${this.baseUrl}/projects/invoice/create`,
      data
    );
  }

  // edit invoice
  updateInvoice(data: any) {
    return this.httpClient.post(
      this.baseUrl + '/projects/invoice/update',
      data
    );
  }

  // delete invoice
  deleteInvoice(data: any) {
    return this.httpClient.post(
      this.baseUrl + '/projects/invoice/delete',
      data
    );
  }

  // download invoice

  downloadInvoice(id: number) {
    const token = localStorage.getItem('token');

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    return this.httpClient.get(
      this.baseUrl + '/projects/invoice/download/' + id,
      {
        headers: headers,
        responseType: 'blob'
      }
    );
  }
}

