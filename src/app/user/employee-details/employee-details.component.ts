import { Component, Inject, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { UserserviceService } from '../userservice.service';
import { DateAdapter } from '@angular/material/core';

import Swal from 'sweetalert2';
import { Url } from 'src/app/url/url';
@Component({
  selector: 'app-employee-details',
  templateUrl: './employee-details.component.html',
  styleUrls: ['./employee-details.component.css']
})
export class EmployeeDetailsComponent {
  employeeData: any;
  imgUrl = Url.imgUrl;
  emp_id: any;
  activeTab: string = 'profile';
  leavedata: any;
  attendancedata: any;
  projectdata: any;
  projectNames: any;
  totaltask: any;
  totalcompletetask: any;
  totalLeaves: any;
  leavebalance: any;
  role: any;
  constructor(
    private dataService: UserserviceService,
    private router: Router,
    private route: ActivatedRoute,
    private dateAdapter: DateAdapter<Date>,
    private matDialog: MatDialog
  ) {
    this.dateAdapter.setLocale('en-GB');
  }

  ngOnInit() {
    this.role = Number(localStorage.getItem('role'));
    const id = this.route.snapshot.params['id'];

    this.dataService.fetchEmployeedetails(id).subscribe((noticeres) => {
      this.employeeData = noticeres[0][0];
      this.totaltask = noticeres[0].totaltask;
      this.totalcompletetask = noticeres[0].countTaskscomplete;
      this.totalLeaves = noticeres[0][0].totalLeaves;
      this.leavebalance = noticeres[0][0].currentBalanceByCategory
      //  console.log(this.leavebalance);
    });
    // this.dataService.fetchempAttendance(data, id).subscribe((noticeres) => {
    //   this.attendancedata = noticeres[0];
    //   // console.log(this.attendancedata);
    // });
    // this.dataService.fetchempLeave(data, id).subscribe((noticeres) => {
    //   this.leavedata = noticeres[0];
    //   // console.log(this.leavedata);
    // });
    // this.dataService.fetchempprojects(data, id).subscribe((noticeres) => {
    //   this.projectdata = noticeres[0];
    //   this.projectNames = noticeres[0].map((project: any) => project.projectname).join(', ');
    // });
  }
  onTabClick(tab: string) {
    this.activeTab = tab;
  }
  downloadExpletter(id: any) { }
  // openDialog(
  //   letter: any,
  //   id: any,
  //   enterAnimation: string,
  //   exitAnimation: string
  // ) {
  //   this.matDialog.open(EditorComponent, {
  //     enterAnimationDuration: enterAnimation,
  //     exitAnimationDuration: exitAnimation,
  //     width: '97%',
  //     height: '97%',
  //     data: {
  //       emp_id: id,
  //       letter: letter,
  //     },
  //   });
  // }

  deleteEmployee(id: any) {
    if (confirm('Do you want to delete this employee?')) {
      // /const data = localStorage.getItem('organization');
      this.dataService.deleteEmployee(id).subscribe((data) => {
        const status = data[0].status;
        const msg = data[0].message;
        if (status === 1) {
          Swal.fire({
            icon: 'success',
            title: msg,
            toast: true,
            position: 'top-end',
            timer: 3000,
            timerProgressBar: true,
            showConfirmButton: false
          });
          this.router.navigate(['Register-Employee']);
        } else {
           Swal.fire({
            icon: 'error',
            title: msg,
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
}
